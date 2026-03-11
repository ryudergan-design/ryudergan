-- Migration: Final Fix for User Profiles RLS and Tenant Visibility
-- Goal: Ensure members of the same organization can see each other's basic profile info.
-- This fixes the issue where ticket lists appear empty because the JOIN with user_profiles fails RLS.

-- 1. Allow users to see profiles of people in their own organization
DROP POLICY IF EXISTS "user_profiles_select_own" ON public.user_profiles;
DROP POLICY IF EXISTS "user_profiles_select_i9" ON public.user_profiles;

-- NEW POLICY: Read access for everyone in the same tenant
CREATE POLICY "user_profiles_select_tenant_members"
  ON public.user_profiles FOR SELECT TO authenticated
  USING (
    organization_id = public.requesting_org_id()
    OR 
    public.is_i9_member()
  );

-- 2. Ensure Admin I9 user has correct role and organization
-- We use the IDs found in the earlier inspection
DO $$
BEGIN
    -- Fix for Profile 1
    UPDATE public.user_profiles 
    SET role = 'admin', organization_id = 'b27476bf-43b2-443e-b1a1-b61d95108caa'
    WHERE user_id = 'b87aa37b-a0c3-4cc7-9131-e1a7eb69e102';

    -- Fix for Profile 2
    UPDATE public.user_profiles 
    SET role = 'admin', organization_id = 'b27476bf-43b2-443e-b1a1-b61d95108caa'
    WHERE user_id = '58be761a-ec43-4445-b46a-2c105470a5fc';
END $$;
