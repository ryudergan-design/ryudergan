-- Migration: Phase 5 Admin Schema Changes
-- 1. user_profiles.is_active column
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
CREATE INDEX IF NOT EXISTS idx_user_profiles_active ON public.user_profiles(organization_id, is_active);

-- 2. canned_templates table
CREATE TABLE IF NOT EXISTS public.canned_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  content text NOT NULL,
  category text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Index on tenant_id
CREATE INDEX IF NOT EXISTS idx_canned_templates_tenant ON public.canned_templates(tenant_id);

-- Enable RLS
ALTER TABLE public.canned_templates ENABLE ROW LEVEL SECURITY;

-- Policies for canned_templates
DO $$ BEGIN
  DROP POLICY IF EXISTS "canned_templates_select_policy" ON public.canned_templates;
  CREATE POLICY "canned_templates_select_policy" ON public.canned_templates
    FOR SELECT TO authenticated
    USING (tenant_id = (SELECT public.requesting_org_id()) OR (SELECT public.is_i9_member()));

  DROP POLICY IF EXISTS "canned_templates_admin_policy" ON public.canned_templates;
  CREATE POLICY "canned_templates_admin_policy" ON public.canned_templates
    FOR ALL TO authenticated
    USING ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()))
    WITH CHECK ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));
END $$;

-- 3. notification_settings table
CREATE TABLE IF NOT EXISTS public.notification_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  email_enabled boolean DEFAULT true,
  in_app_enabled boolean DEFAULT true,
  UNIQUE(tenant_id, event_type)
);

-- Enable RLS
ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;

-- Policies for notification_settings
DO $$ BEGIN
  DROP POLICY IF EXISTS "notification_settings_select_policy" ON public.notification_settings;
  CREATE POLICY "notification_settings_select_policy" ON public.notification_settings
    FOR SELECT TO authenticated
    USING (tenant_id = (SELECT public.requesting_org_id()) OR (SELECT public.is_i9_member()));

  DROP POLICY IF EXISTS "notification_settings_admin_policy" ON public.notification_settings;
  CREATE POLICY "notification_settings_admin_policy" ON public.notification_settings
    FOR ALL TO authenticated
    USING ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()))
    WITH CHECK ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));
END $$;

-- Seed defaults for existing orgs using CROSS JOIN with 6 event types
INSERT INTO public.notification_settings (tenant_id, event_type)
SELECT o.id, e.event_type
FROM public.organizations o
CROSS JOIN (
  VALUES 
    ('ticket_created'), 
    ('ticket_assigned'), 
    ('ticket_replied'), 
    ('ticket_resolved'), 
    ('sla_warning'), 
    ('sla_breached')
) AS e(event_type)
ON CONFLICT (tenant_id, event_type) DO NOTHING;

-- 4. email_templates table
CREATE TABLE IF NOT EXISTS public.email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  event_type text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  UNIQUE(tenant_id, event_type)
);

-- Enable RLS
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;

-- Policies for email_templates
DO $$ BEGIN
  DROP POLICY IF EXISTS "email_templates_select_policy" ON public.email_templates;
  CREATE POLICY "email_templates_select_policy" ON public.email_templates
    FOR SELECT TO authenticated
    USING (tenant_id = (SELECT public.requesting_org_id()) OR (SELECT public.is_i9_member()));

  DROP POLICY IF EXISTS "email_templates_admin_policy" ON public.email_templates;
  CREATE POLICY "email_templates_admin_policy" ON public.email_templates
    FOR ALL TO authenticated
    USING ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()))
    WITH CHECK ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));
END $$;
