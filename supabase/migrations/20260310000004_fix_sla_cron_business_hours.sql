-- Migration: Business-hours-aware SLA Breach Checker
--
-- Updates:
-- 1. Adds is_within_business_hours helper function
-- 2. Updates check_sla_breaches to only run during business hours for each tenant

-- ---------------------------------------------------------------------------
-- 1. is_within_business_hours helper
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.is_within_business_hours(p_tenant_id uuid, p_time timestamptz)
RETURNS boolean AS $$
DECLARE
  v_config record;
  v_day_of_week integer;
  v_time_only time;
  v_start_time time;
  v_end_time time;
BEGIN
  -- Fetch tenant config
  SELECT * INTO v_config FROM public.business_hours_config WHERE tenant_id = p_tenant_id;
  IF NOT FOUND THEN RETURN true; END IF; 

  -- Day of week (0=Sun, 6=Sat) and time in tenant timezone
  v_day_of_week := extract(dow from p_time AT TIME ZONE v_config.timezone);
  v_time_only := (p_time AT TIME ZONE v_config.timezone)::time;

  -- Check if day is working day
  IF NOT (v_day_of_week = ANY(v_config.working_days)) THEN
    RETURN false;
  END IF;

  v_start_time := (LPAD(v_config.start_hour::text, 2, '0') || ':' || LPAD(v_config.start_minute::text, 2, '0') || ':00')::time;
  v_end_time := (LPAD(v_config.end_hour::text, 2, '0') || ':' || LPAD(v_config.end_minute::text, 2, '0') || ':00')::time;

  -- Check if time is within bounds
  IF v_time_only < v_start_time OR v_time_only > v_end_time THEN
    RETURN false;
  END IF;

  RETURN true;
END;
$$ LANGUAGE plpgsql STABLE;

-- ---------------------------------------------------------------------------
-- 2. Update check_sla_breaches
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.check_sla_breaches()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Insert sla_warning for tickets approaching breach within 1 hour
  -- Filtered by: only if NOW is within business hours for that tenant
  INSERT INTO public.notifications (user_id, type, title, body, ticket_id, tenant_id, created_at)
  SELECT
    COALESCE(t.assigned_to, up.user_id) AS user_id,
    'sla_warning' AS type,
    'SLA em risco' AS title,
    'Ticket #' || t.id || ' estoura em breve' AS body,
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
    -- Only alert if we are currently in business hours
    AND public.is_within_business_hours(t.tenant_id, NOW())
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
    -- Breach is detected regardless of current hour, but usually breach timer pauses outside BH
    -- If breach due date was set correctly (BH-aware), this check is fine.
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
        AND n.created_at > NOW() - INTERVAL '4 hours'
    )
    AND COALESCE(t.assigned_to, up.user_id) IS NOT NULL;
END;
$$;
