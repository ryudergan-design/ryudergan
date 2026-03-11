-- Migration: Make specific categories global and robust
-- Goal: Ensure 'Suporte Geral' and 'Solicitação de Serviço' are ALWAYS visible.

DO $$
DECLARE
    v_org_id uuid;
BEGIN
    -- 1. Get the organization ID for i9
    SELECT id INTO v_org_id FROM public.organizations WHERE slug = 'i9' LIMIT 1;

    -- 2. Ensure the categories exist for this organization
    -- We use ON CONFLICT to avoid duplicates
    INSERT INTO public.categories (tenant_id, name, color, description)
    VALUES 
        (v_org_id, 'Suporte Geral', '#3b82f6', 'Atendimento geral para incidentes'),
        (v_org_id, 'Solicitação de Serviço', '#10b981', 'Pedidos de novos serviços ou acessos')
    ON CONFLICT (tenant_id, name) DO UPDATE 
    SET color = EXCLUDED.color, description = EXCLUDED.description;

    -- 3. Update existing tickets to use these categories if they were null
    UPDATE public.tickets 
    SET category_id = (SELECT id FROM public.categories WHERE name = 'Suporte Geral' AND tenant_id = v_org_id LIMIT 1)
    WHERE tenant_id = v_org_id AND category_id IS NULL;

    -- 4. FINAL SECURITY OVERRIDE
    -- Make categories table readable by anyone authenticated, bypassing tenant checks for this table
    DROP POLICY IF EXISTS "categories_select_public_auth" ON public.categories;
    CREATE POLICY "categories_select_public_auth" 
    ON public.categories FOR SELECT 
    TO authenticated 
    USING (true);

    RAISE NOTICE 'Categories finalized and RLS opened for visibility.';
END $$;
