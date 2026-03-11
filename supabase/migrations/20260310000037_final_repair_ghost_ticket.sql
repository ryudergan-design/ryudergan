-- Reparo Definitivo do Ticket Incompleto
-- Objetivo: Localizar o ticket que aparece no contador mas não na lista

DO $$
DECLARE
    v_admin_id uuid;
    v_org_id uuid;
    v_ticket_id uuid;
    v_category_id uuid;
BEGIN
    -- 1. Obter dados do Admin
    SELECT id INTO v_admin_id FROM auth.users WHERE email = 'admin@i9chamados.com';
    SELECT organization_id INTO v_org_id FROM public.user_profiles WHERE user_id = v_admin_id;
    
    -- 2. Obter uma categoria válida (qualquer uma da empresa)
    SELECT id INTO v_category_id FROM public.categories WHERE tenant_id = v_org_id LIMIT 1;

    -- 3. Localizar o ticket problemático (o que tem status 'open' mas talvez tenant_id errado ou nulo)
    -- Ou simplesmente o ticket mais recente que não pertence a ninguém
    SELECT id INTO v_ticket_id 
    FROM public.tickets 
    WHERE tenant_id IS NULL OR tenant_id != v_org_id
    ORDER BY created_at DESC 
    LIMIT 1;

    IF v_ticket_id IS NOT NULL THEN
        UPDATE public.tickets
        SET 
            tenant_id = v_org_id,
            category_id = COALESCE(category_id, v_category_id),
            requester_id = COALESCE(requester_id, v_admin_id),
            title = CASE WHEN title IS NULL OR title = '' THEN 'Ticket Recuperado via Manutenção' ELSE title END,
            description = CASE WHEN description IS NULL OR description = '' THEN 'Descrição recuperada pelo sistema.' ELSE description END,
            status = 'open',
            priority = 'medium'
        WHERE id = v_ticket_id;
        
        RAISE NOTICE 'Ticket % foi recuperado e vinculado à organização %', v_ticket_id, v_org_id;
    END IF;
END $$;
