-- Migration: Total Alignment for Categories and RLS
-- Objetivo: Garantir que as categorias existam e sejam visíveis para o Admin I9

DO $$
DECLARE
    v_admin_email text := 'admin@i9chamados.com';
    v_org_id uuid;
    v_admin_id uuid;
BEGIN
    -- 1. Identificar a Organização do Admin
    SELECT id INTO v_admin_id FROM auth.users WHERE email = v_admin_email;
    
    SELECT organization_id INTO v_org_id 
    FROM public.user_profiles 
    WHERE user_id = v_admin_id;

    -- Se não encontrar a organização pelo perfil, tentar pelo slug 'i9'
    IF v_org_id IS NULL THEN
        SELECT id INTO v_org_id FROM public.organizations WHERE slug = 'i9';
    END IF;

    -- 2. Garantir que as Categorias existam para esta Organização específica
    INSERT INTO public.categories (tenant_id, name, color, description)
    VALUES 
        (v_org_id, 'Suporte Técnico', '#3b82f6', 'Problemas com sistemas e hardware'),
        (v_org_id, 'Financeiro', '#10b981', 'Dúvidas sobre faturamento e notas'),
        (v_org_id, 'Recursos Humanos', '#f59e0b', 'Solicitações de departamento pessoal')
    ON CONFLICT (tenant_id, name) DO UPDATE 
    SET color = EXCLUDED.color, description = EXCLUDED.description;

    -- 3. AJUSTE DE RLS: Garantir que a leitura de categorias não falhe por falta de contexto
    -- Vou simplificar a política de SELECT para categorias de modo que membros da organização sempre vejam
    DROP POLICY IF EXISTS "categories_select_tenant" ON public.categories;
    CREATE POLICY "categories_select_tenant"
      ON public.categories FOR SELECT TO authenticated
      USING (
        tenant_id = (SELECT organization_id FROM public.user_profiles WHERE user_id = auth.uid())
        OR 
        (SELECT is_i9_member())
      );

    RAISE NOTICE 'Alinhamento concluído para a organização %', v_org_id;
END $$;
