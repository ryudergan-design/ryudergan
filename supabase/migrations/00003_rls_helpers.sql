-- 00003_rls_helpers.sql
-- Helper functions used by RLS policies across all tenant-scoped tables.
-- These extract claims from the JWT to avoid per-query joins.

-- Check if current user belongs to I9 (the operator org with cross-tenant access)
CREATE OR REPLACE FUNCTION public.is_i9_member()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.organizations
    WHERE id = ((SELECT auth.jwt()) ->> 'organization_id')::uuid
    AND slug = 'i9'
  );
$$;

-- Extract current user's organization_id from JWT claims
CREATE OR REPLACE FUNCTION public.requesting_org_id()
RETURNS uuid
LANGUAGE sql
STABLE
AS $$
  SELECT ((SELECT auth.jwt()) ->> 'organization_id')::uuid;
$$;

-- Extract current user's role from JWT claims
CREATE OR REPLACE FUNCTION public.requesting_user_role()
RETURNS text
LANGUAGE sql
STABLE
AS $$
  SELECT (SELECT auth.jwt()) ->> 'user_role';
$$;
