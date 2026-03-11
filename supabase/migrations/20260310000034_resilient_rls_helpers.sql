-- Migration: Resilient RLS Helpers
--
-- Updates the RLS helper functions to be more robust by:
-- 1. Falling back to a database query if JWT claims are missing.
-- 2. Using SECURITY DEFINER to bypass RLS recursion.
-- 3. Correcting the is_i9_member check to handle missing JWT claims.

-- 1. Extract current user's organization_id
CREATE OR REPLACE FUNCTION public.requesting_org_id()
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  org_id uuid;
BEGIN
  -- Try JWT claim first
  org_id := ((public.auth_jwt()) ->> 'organization_id')::uuid;
  
  -- Fallback to database query
  IF org_id IS NULL THEN
    SELECT organization_id INTO org_id
    FROM public.user_profiles
    WHERE user_id = auth.uid();
  END IF;
  
  RETURN org_id;
END;
$$;

-- Helper to access auth.jwt() safely within SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.auth_jwt()
RETURNS jsonb
LANGUAGE sql
STABLE
AS $$
  SELECT auth.jwt();
$$;

-- 2. Extract current user's role
CREATE OR REPLACE FUNCTION public.requesting_user_role()
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  user_role text;
BEGIN
  -- Try JWT claim first
  user_role := (public.auth_jwt()) ->> 'user_role';
  
  -- Fallback to database query
  IF user_role IS NULL OR user_role = 'null' THEN
    SELECT role INTO user_role
    FROM public.user_profiles
    WHERE user_id = auth.uid();
  END IF;
  
  RETURN user_role;
END;
$$;

-- 3. Check if current user belongs to I9
CREATE OR REPLACE FUNCTION public.is_i9_member()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  is_member boolean;
BEGIN
  -- Check via organizations table using the requesting_org_id logic
  SELECT EXISTS (
    SELECT 1 FROM public.organizations
    WHERE id = public.requesting_org_id()
    AND slug = 'i9'
  ) INTO is_member;
  
  RETURN is_member;
END;
$$;

-- Ensure public can call these (they are STABLE and SECURITY DEFINER)
GRANT EXECUTE ON FUNCTION public.requesting_org_id TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.requesting_user_role TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_i9_member TO authenticated, anon;
