-- 00002_user_profiles.sql
-- Creates user_profiles table linking auth.users to an organization and role.
-- Each authenticated user has exactly one profile with tenant context.

CREATE TABLE public.user_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  organization_id uuid NOT NULL REFERENCES public.organizations(id),
  role text CHECK (role IN ('solicitante', 'atendente', 'admin')),
  full_name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for RLS policy performance (avoid full table scans)
CREATE INDEX idx_user_profiles_user_id ON public.user_profiles(user_id);
CREATE INDEX idx_user_profiles_org_id ON public.user_profiles(organization_id);
