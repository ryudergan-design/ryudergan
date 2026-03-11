-- Maintenance: Create generic categories and fix existing tickets
-- Organization: I9 (b27476bf-43b2-443e-b1a1-b61d95108caa)

DO $$
DECLARE
    v_org_id uuid := 'b27476bf-43b2-443e-b1a1-b61d95108caa';
    v_cat_suporte_id uuid;
    v_cat_servico_id uuid;
BEGIN
    -- 1. Criar Categorias Genéricas (se não existirem)
    INSERT INTO public.categories (tenant_id, name, color, description)
    VALUES (v_org_id, 'Suporte Geral', '#3b82f6', 'Atendimento para problemas diversos')
    ON CONFLICT (tenant_id, name) DO NOTHING
    RETURNING id INTO v_cat_suporte_id;

    -- Se já existia e não retornou ID, buscar o ID existente
    IF v_cat_suporte_id IS NULL THEN
        SELECT id INTO v_cat_suporte_id FROM public.categories WHERE tenant_id = v_org_id AND name = 'Suporte Geral';
    END IF;

    INSERT INTO public.categories (tenant_id, name, color, description)
    VALUES (v_org_id, 'Solicitação de Serviço', '#10b981', 'Pedidos de novas implementações ou acessos')
    ON CONFLICT (tenant_id, name) DO NOTHING
    RETURNING id INTO v_cat_servico_id;

    IF v_cat_servico_id IS NULL THEN
        SELECT id INTO v_cat_servico_id FROM public.categories WHERE tenant_id = v_org_id AND name = 'Solicitação de Serviço';
    END IF;

    -- 2. Atualizar Tickets Existentes
    -- Ticket: Criação de Site -> Solicitação de Serviço
    UPDATE public.tickets
    SET category_id = v_cat_servico_id,
        updated_at = now()
    WHERE title ILIKE 'Criação de Site';

    -- Ticket: testeeeeeeeee -> Suporte Geral
    UPDATE public.tickets
    SET category_id = v_cat_suporte_id,
        updated_at = now()
    WHERE title ILIKE 'testeeeeeeeee';

    RAISE NOTICE 'Manutenção concluída: Categorias criadas e tickets normalizados.';
END $$;
