-- Migration: SLA Breach Detection via pg_cron
--
-- Creates:
-- 1. notifications table (for SLA and future notification events)
-- 2. pg_cron job running every 5 minutes to detect imminent SLA breaches
-- 3. Inserts sla_warning for tickets breaching within 1 hour
-- 4. Inserts sla_breached for tickets already past due
-- 5. Duplicate prevention: no repeat alert within 2 hours for same ticket

-- ---------------------------------------------------------------------------
-- 1. notifications table (Phase 6 will extend; this provides the minimum)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  body text,
  ticket_id uuid REFERENCES public.tickets(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_ticket_type ON public.notifications(ticket_id, type);
CREATE INDEX IF NOT EXISTS idx_notifications_tenant ON public.notifications(tenant_id);

-- RLS for notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can only read their own notifications
CREATE POLICY "notifications_select_own"
  ON public.notifications
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- System inserts via SECURITY DEFINER functions (cron job uses superuser)
-- No INSERT policy needed for pg_cron (runs as superuser)

-- ---------------------------------------------------------------------------
-- 2. pg_cron extension
-- ---------------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS pg_cron;

-- ---------------------------------------------------------------------------
-- 3. SLA breach detection function (called by cron)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.check_sla_breaches()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Insert sla_warning for tickets approaching breach within 1 hour
  INSERT INTO public.notifications (user_id, type, title, body, ticket_id, tenant_id, created_at)
  SELECT
    COALESCE(t.assigned_to, up.user_id) AS user_id,
    'sla_warning' AS type,
    'SLA em risco' AS title,
    'Ticket #' || t.id || ' estoura em menos de 1 hora' AS body,
    t.id AS ticket_id,
    t.tenant_id,
    NOW()
  FROM public.tickets t
  LEFT JOIN public.user_profiles up
    ON up.organization_id = t.tenant_id
    AND up.role = 'atendente'
    AND t.assigned_to IS NULL
  WHERE t.status NOT IN ('resolved', 'closed')
    AND t.sla_paused_at IS NULL
    AND (
      (t.sla_response_due_at IS NOT NULL
        AND t.sla_response_status = 'active'
        AND t.sla_response_due_at BETWEEN NOW() AND NOW() + INTERVAL '1 hour')
      OR
      (t.sla_resolution_due_at IS NOT NULL
        AND t.sla_resolution_status = 'active'
        AND t.sla_resolution_due_at BETWEEN NOW() AND NOW() + INTERVAL '1 hour')
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.notifications n
      WHERE n.ticket_id = t.id
        AND n.type IN ('sla_warning', 'sla_breached')
        AND n.created_at > NOW() - INTERVAL '2 hours'
    )
    -- Ensure we have a valid user_id (either assigned_to exists or we found agents)
    AND COALESCE(t.assigned_to, up.user_id) IS NOT NULL;

  -- Insert sla_breached for tickets already past due
  INSERT INTO public.notifications (user_id, type, title, body, ticket_id, tenant_id, created_at)
  SELECT
    COALESCE(t.assigned_to, up.user_id) AS user_id,
    'sla_breached' AS type,
    'SLA estourado' AS title,
    'Ticket #' || t.id || ' ultrapassou o prazo de SLA' AS body,
    t.id AS ticket_id,
    t.tenant_id,
    NOW()
  FROM public.tickets t
  LEFT JOIN public.user_profiles up
    ON up.organization_id = t.tenant_id
    AND up.role = 'atendente'
    AND t.assigned_to IS NULL
  WHERE t.status NOT IN ('resolved', 'closed')
    AND t.sla_paused_at IS NULL
    AND (
      (t.sla_response_due_at IS NOT NULL
        AND t.sla_response_status = 'active'
        AND t.sla_response_due_at < NOW())
      OR
      (t.sla_resolution_due_at IS NOT NULL
        AND t.sla_resolution_status = 'active'
        AND t.sla_resolution_due_at < NOW())
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.notifications n
      WHERE n.ticket_id = t.id
        AND n.type IN ('sla_warning', 'sla_breached')
        AND n.created_at > NOW() - INTERVAL '2 hours'
    )
    AND COALESCE(t.assigned_to, up.user_id) IS NOT NULL;
END;
$$;

-- ---------------------------------------------------------------------------
-- 4. Schedule cron job every 5 minutes
-- ---------------------------------------------------------------------------

SELECT cron.schedule(
  'sla-breach-check',
  '*/5 * * * *',
  'SELECT public.check_sla_breaches()'
);
