-- 00004_access_token_hook.sql
-- Custom access token hook that injects organization_id and user_role
-- into every JWT issued by Supabase Auth.
-- This enables RLS policies to read tenant context directly from the token.
--
-- After applying this migration, enable the hook in Supabase Dashboard:
-- Authentication > Hooks > Custom Access Token Hook > select public.custom_access_token_hook

CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  claims jsonb;
  user_org_id uuid;
  user_role text;
BEGIN
  -- Fetch user profile data
  SELECT organization_id, role INTO user_org_id, user_role
  FROM public.user_profiles
  WHERE user_id = (event->>'user_id')::uuid;

  claims := event->'claims';

  -- Inject organization_id into JWT claims
  IF user_org_id IS NOT NULL THEN
    claims := jsonb_set(claims, '{organization_id}', to_jsonb(user_org_id::text));
  END IF;

  -- Inject user_role into JWT claims (null if no role assigned yet)
  IF user_role IS NOT NULL THEN
    claims := jsonb_set(claims, '{user_role}', to_jsonb(user_role));
  ELSE
    claims := jsonb_set(claims, '{user_role}', 'null');
  END IF;

  event := jsonb_set(event, '{claims}', claims);
  RETURN event;
END;
$$;

-- Grant permissions for supabase_auth_admin to execute the hook
GRANT USAGE ON SCHEMA public TO supabase_auth_admin;
GRANT EXECUTE ON FUNCTION public.custom_access_token_hook TO supabase_auth_admin;

-- Revoke from other roles for security
REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook FROM authenticated, anon, public;

-- The hook needs to read user_profiles to get org and role
GRANT SELECT ON TABLE public.user_profiles TO supabase_auth_admin;
