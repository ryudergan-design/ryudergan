-- Migration: Ultra Resilient RLS Helpers
-- Goal: Ensure Admin I9 is ALWAYS recognized, even without JWT claims.

CREATE OR REPLACE FUNCTION public.requesting_org_id()
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY DEFINER -- Crucial: corre como sistema para evitar recursão
SET search_path = ''
AS $$
DECLARE
  org_id uuid;
BEGIN
  -- 1. Tentar pegar do JWT (mais rápido)
  org_id := ((public.auth_jwt()) ->> 'organization_id')::uuid;
  
  -- 2. Fallback: Se não estiver no JWT, buscar no perfil real
  IF org_id IS NULL THEN
    SELECT organization_id INTO org_id
    FROM public.user_profiles
    WHERE user_id = auth.uid();
  END IF;
  
  RETURN org_id;
END;
$$;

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
  -- Verificar se a organização do usuário tem o slug 'i9'
  SELECT EXISTS (
    SELECT 1 FROM public.organizations
    WHERE id = public.requesting_org_id()
    AND slug = 'i9'
  ) INTO is_member;
  
  RETURN COALESCE(is_member, false);
END;
$$;

-- Garantir que todos possam executar essas funções de segurança
GRANT EXECUTE ON FUNCTION public.requesting_org_id TO authenticated, anon;
GRANT EXECUTE ON FUNCTION public.is_i9_member TO authenticated, anon;
