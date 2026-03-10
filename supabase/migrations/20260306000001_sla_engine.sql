-- Migration: SLA Engine tables and ticket SLA fields
--
-- Creates:
-- 1. sla_policies table (per-tenant SLA policy definitions)
-- 2. business_hours_config table (per-tenant business hours settings)
-- 3. Ticket SLA tracking fields (ALTER TABLE tickets)
-- 4. RLS policies for tenant-scoped access
-- 5. updated_at triggers
-- 6. Default business_hours_config for existing organizations

-- ---------------------------------------------------------------------------
-- 1. sla_policies table
-- ---------------------------------------------------------------------------

CREATE TABLE public.sla_policies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  name text NOT NULL,
  description text,
  priority_times jsonb NOT NULL,
  -- Structure: {
  --   "urgent":  { "response_minutes": N, "resolution_minutes": N },
  --   "high":    { "response_minutes": N, "resolution_minutes": N },
  --   "medium":  { "response_minutes": N, "resolution_minutes": N },
  --   "low":     { "response_minutes": N, "resolution_minutes": N }
  -- }
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_sla_policies_tenant ON public.sla_policies(tenant_id);
CREATE INDEX idx_sla_policies_active ON public.sla_policies(tenant_id, is_active);

-- ---------------------------------------------------------------------------
-- 2. business_hours_config table
-- ---------------------------------------------------------------------------

CREATE TABLE public.business_hours_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id) UNIQUE,
  start_hour integer NOT NULL DEFAULT 9,
  start_minute integer NOT NULL DEFAULT 0,
  end_hour integer NOT NULL DEFAULT 18,
  end_minute integer NOT NULL DEFAULT 0,
  working_days integer[] NOT NULL DEFAULT '{1,2,3,4,5}',
  timezone text NOT NULL DEFAULT 'America/Sao_Paulo',
  updated_at timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT valid_start_hour CHECK (start_hour >= 0 AND start_hour <= 23),
  CONSTRAINT valid_start_minute CHECK (start_minute >= 0 AND start_minute <= 59),
  CONSTRAINT valid_end_hour CHECK (end_hour >= 0 AND end_hour <= 23),
  CONSTRAINT valid_end_minute CHECK (end_minute >= 0 AND end_minute <= 59)
);

-- ---------------------------------------------------------------------------
-- 3. Ticket SLA tracking fields
-- ---------------------------------------------------------------------------

ALTER TABLE public.tickets
  ADD COLUMN IF NOT EXISTS sla_policy_id uuid REFERENCES public.sla_policies(id),
  ADD COLUMN IF NOT EXISTS sla_response_due_at timestamptz,
  ADD COLUMN IF NOT EXISTS sla_resolution_due_at timestamptz,
  ADD COLUMN IF NOT EXISTS sla_first_response_at timestamptz,
  ADD COLUMN IF NOT EXISTS sla_paused_at timestamptz,
  ADD COLUMN IF NOT EXISTS sla_elapsed_paused integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS sla_total_response_minutes integer,
  ADD COLUMN IF NOT EXISTS sla_total_resolution_minutes integer,
  ADD COLUMN IF NOT EXISTS sla_response_status text DEFAULT 'active'
    CHECK (sla_response_status IN ('active', 'paused', 'met', 'breached')),
  ADD COLUMN IF NOT EXISTS sla_resolution_status text DEFAULT 'active'
    CHECK (sla_resolution_status IN ('active', 'paused', 'met', 'breached'));

CREATE INDEX idx_tickets_sla_policy ON public.tickets(sla_policy_id);
CREATE INDEX idx_tickets_sla_response_due ON public.tickets(sla_response_due_at)
  WHERE sla_response_status = 'active';
CREATE INDEX idx_tickets_sla_resolution_due ON public.tickets(sla_resolution_due_at)
  WHERE sla_resolution_status = 'active';

-- ---------------------------------------------------------------------------
-- 4. RLS policies
-- ---------------------------------------------------------------------------

ALTER TABLE public.sla_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_hours_config ENABLE ROW LEVEL SECURITY;

-- sla_policies: I9 members (agents/admins) can read all policies
CREATE POLICY "sla_policies_select_i9"
  ON public.sla_policies
  FOR SELECT
  TO authenticated
  USING ((SELECT public.is_i9_member()));

-- sla_policies: tenant members can read their own policies
CREATE POLICY "sla_policies_select_tenant"
  ON public.sla_policies
  FOR SELECT
  TO authenticated
  USING (tenant_id = (SELECT public.requesting_org_id()));

-- sla_policies: only admins can insert
CREATE POLICY "sla_policies_insert_admin"
  ON public.sla_policies
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  );

-- sla_policies: only admins can update
CREATE POLICY "sla_policies_update_admin"
  ON public.sla_policies
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  )
  WITH CHECK (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  );

-- sla_policies: only admins can delete
CREATE POLICY "sla_policies_delete_admin"
  ON public.sla_policies
  FOR DELETE
  TO authenticated
  USING (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  );

-- business_hours_config: I9 members can read all configs
CREATE POLICY "business_hours_config_select_i9"
  ON public.business_hours_config
  FOR SELECT
  TO authenticated
  USING ((SELECT public.is_i9_member()));

-- business_hours_config: tenant members can read their own config
CREATE POLICY "business_hours_config_select_tenant"
  ON public.business_hours_config
  FOR SELECT
  TO authenticated
  USING (tenant_id = (SELECT public.requesting_org_id()));

-- business_hours_config: only admins can insert
CREATE POLICY "business_hours_config_insert_admin"
  ON public.business_hours_config
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  );

-- business_hours_config: only admins can update
CREATE POLICY "business_hours_config_update_admin"
  ON public.business_hours_config
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  )
  WITH CHECK (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  );

-- ---------------------------------------------------------------------------
-- 5. updated_at triggers
-- ---------------------------------------------------------------------------

-- Reusable trigger function (create if not exists)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER sla_policies_updated_at
  BEFORE UPDATE ON public.sla_policies
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER business_hours_config_updated_at
  BEFORE UPDATE ON public.business_hours_config
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 6. Bootstrap default business_hours_config for existing organizations
-- ---------------------------------------------------------------------------

INSERT INTO public.business_hours_config (tenant_id)
SELECT id FROM public.organizations
ON CONFLICT (tenant_id) DO NOTHING;
