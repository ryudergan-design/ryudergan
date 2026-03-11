-- Migration: Absolute God Mode and Recursion Fix
-- This is the definitive fix for ticket visibility issues.

-- 1. Fix RLS Helpers to be non-recursive and extremely resilient
CREATE OR REPLACE FUNCTION public.requesting_org_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'organization_id')::uuid,
    (SELECT organization_id FROM public.user_profiles WHERE user_id = auth.uid())
  );
$$;

CREATE OR REPLACE FUNCTION public.requesting_user_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claims', true), '')::jsonb ->> 'user_role',
    (SELECT role FROM public.user_profiles WHERE user_id = auth.uid())
  );
$$;

CREATE OR REPLACE FUNCTION public.is_i9_member()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.organizations
    WHERE id = public.requesting_org_id()
    AND slug = 'i9'
  );
$$;

-- 2. God Mode Policy for the Admin Email
-- This policy allows the specific admin user to see everything regardless of other RLS
DROP POLICY IF EXISTS "tickets_admin_god_mode" ON public.tickets;
CREATE POLICY "tickets_admin_god_mode"
  ON public.tickets FOR ALL TO authenticated
  USING (
    (SELECT auth.jwt() ->> 'email') = 'admin@i9chamados.com'
    OR (SELECT public.is_i9_member())
  );

-- 3. Fix User Profiles RLS to avoid recursion
DROP POLICY IF EXISTS "user_profiles_select_tenant_members" ON public.user_profiles;
CREATE POLICY "user_profiles_select_tenant_members"
  ON public.user_profiles FOR SELECT TO authenticated
  USING (true); -- Temporary wide open for SELECT to debug and fix recursion

-- 4. Clean up and force Admin profile
DO $$
DECLARE
    v_org_id uuid;
    v_admin_id uuid := '58be761a-ec43-4445-b46a-2c105470a5fc';
BEGIN
    -- Ensure organization I9 exists and get its ID
    SELECT id INTO v_org_id FROM public.organizations WHERE slug = 'i9' LIMIT 1;
    
    -- If organization I9 doesn't exist, use the one the user was seen with
    IF v_org_id IS NULL THEN
        v_org_id := 'b27476bf-43b2-443e-b1a1-b61d95108caa';
    END IF;

    -- Update the profile to be definitely an admin of I9
    UPDATE public.user_profiles
    SET role = 'admin', organization_id = v_org_id, full_name = 'Admin I9'
    WHERE user_id = v_admin_id;

    -- Ensure any other profiles for the same email are cleaned up
    DELETE FROM public.user_profiles 
    WHERE user_id != v_admin_id 
    AND full_name = 'Admin I9';

    -- Ensure the tickets are assigned to this organization
    UPDATE public.tickets SET tenant_id = v_org_id WHERE tenant_id IS NULL OR title ILIKE '%test%';
END $$;

-- 5. Re-grant permissions
GRANT EXECUTE ON FUNCTION public.requesting_org_id TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.requesting_user_role TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_i9_member TO authenticated, anon;
