-- 00006_fix_hook_rls.sql
-- Allow the access token hook (running as supabase_auth_admin) to read user_profiles
-- despite RLS being enabled. Without this, the hook cannot resolve user_role/organization_id.

CREATE POLICY "user_profiles_select_auth_admin"
  ON public.user_profiles
  FOR SELECT
  TO supabase_auth_admin
  USING (true);
