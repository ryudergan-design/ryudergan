-- Maintenance: Assign specific categories to the two ghost tickets
-- Organization: I9 (b27476bf-43b2-443e-b1a1-b61d95108caa)

DO $$
DECLARE
    v_org_id uuid := 'b27476bf-43b2-443e-b1a1-b61d95108caa';
    v_cat_suporte_id uuid;
    v_cat_servico_id uuid;
BEGIN
    -- 1. Obter os IDs das categorias que acabamos de validar
    SELECT id INTO v_cat_suporte_id FROM public.categories WHERE name = 'Suporte Geral' AND tenant_id = v_org_id LIMIT 1;
    SELECT id INTO v_cat_servico_id FROM public.categories WHERE name = 'Solicitação de Serviço' AND tenant_id = v_org_id LIMIT 1;

    -- 2. Atualizar o ticket "Criação de Site"
    UPDATE public.tickets
    SET category_id = v_cat_servico_id,
        updated_at = now()
    WHERE (title ILIKE 'Criação de Site' OR id = '33e354a5-5e03-4667-a4a0-c40c818a8dc4')
      AND tenant_id = v_org_id;

    -- 3. Atualizar o ticket "testeeeeeeeee"
    UPDATE public.tickets
    SET category_id = v_cat_suporte_id,
        updated_at = now()
    WHERE (title ILIKE 'testeeeeeeeee' OR id = 'c6c6d487-b17a-47c5-898c-9dfa340584ac')
      AND tenant_id = v_org_id;

    RAISE NOTICE 'Tickets atualizados com sucesso: Criação de Site (Serviço) e testeeeeeeeee (Suporte).';
END $$;
