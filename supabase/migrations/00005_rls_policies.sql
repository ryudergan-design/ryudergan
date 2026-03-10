-- 00005_rls_policies.sql
-- RLS policies for organizations and user_profiles tables.
-- Pattern: tenant sees own data, I9 org sees all data (cross-tenant).

-- Organizations: all authenticated users can read (needed for dropdowns, etc.)
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "organizations_select"
  ON public.organizations
  FOR SELECT
  TO authenticated
  USING (true);

-- User profiles: users can read own profile; I9 members can read all profiles
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_profiles_select_own"
  ON public.user_profiles
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "user_profiles_select_i9"
  ON public.user_profiles
  FOR SELECT
  TO authenticated
  USING ((SELECT public.is_i9_member()));

-- User profiles: users can update their own profile (e.g., name changes by admin are separate)
CREATE POLICY "user_profiles_update_own"
  ON public.user_profiles
  FOR UPDATE
  TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

-- User profiles: I9 admins can insert new profiles (user creation)
CREATE POLICY "user_profiles_insert_i9_admin"
  ON public.user_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (
    (SELECT public.is_i9_member())
    AND (SELECT public.requesting_user_role()) = 'admin'
  );

-- User profiles: I9 admins can update any profile (role/org changes)
CREATE POLICY "user_profiles_update_i9_admin"
  ON public.user_profiles
  FOR UPDATE
  TO authenticated
  USING (
    (SELECT public.is_i9_member())
    AND (SELECT public.requesting_user_role()) = 'admin'
  )
  WITH CHECK (
    (SELECT public.is_i9_member())
    AND (SELECT public.requesting_user_role()) = 'admin'
  );
