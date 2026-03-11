-- Migration: Ensure I9 organization consistency
-- Goal: Fix any ID mismatch for the 'i9' organization slug

DO $$
DECLARE
    v_true_org_id uuid := 'b27476bf-43b2-443e-b1a1-b61d95108caa';
BEGIN
    -- 1. Garantir que a organização I9 tenha este ID
    UPDATE public.organizations SET id = v_true_org_id WHERE slug = 'i9';
    
    -- 2. Garantir que todos os perfis 'Admin I9' e 'Solicitante I9' estejam nela
    UPDATE public.user_profiles SET organization_id = v_true_org_id WHERE organization_id IS NULL OR full_name LIKE '%I9%';

    -- 3. Garantir que os tickets estejam nela
    UPDATE public.tickets SET tenant_id = v_true_org_id WHERE tenant_id IS NULL OR title ILIKE 'testeeeeeeeee' OR title ILIKE 'Criação de Site';

    RAISE NOTICE 'Sincronização de Organização concluída.';
END $$;
