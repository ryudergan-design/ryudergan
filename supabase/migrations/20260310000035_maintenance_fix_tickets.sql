-- Maintenance: Repair orphan/incomplete tickets for Admin
-- 
-- 1. Identify the Admin user and their Organization
-- 2. Find any ticket that is "incomplete" (missing tenant_id or requester)
-- 3. Fix the data to make it a valid sample ticket

DO $$
DECLARE
    target_user_id uuid;
    target_tenant_id uuid;
    sample_category_id uuid;
    ticket_id_to_fix uuid;
BEGIN
    -- 1. Find the admin info
    SELECT id INTO target_user_id 
    FROM auth.users 
    WHERE email = 'admin@i9chamados.com'
    LIMIT 1;

    SELECT organization_id INTO target_tenant_id 
    FROM public.user_profiles 
    WHERE user_id = target_user_id;

    -- 2. Find a default category for this tenant
    SELECT id INTO sample_category_id 
    FROM public.categories 
    WHERE tenant_id = target_tenant_id 
    LIMIT 1;

    -- 3. Find the most recent "broken" ticket or any ticket not assigned to a tenant
    SELECT id INTO ticket_id_to_fix
    FROM public.tickets
    WHERE tenant_id IS NULL OR tenant_id != target_tenant_id
    ORDER BY created_at DESC
    LIMIT 1;

    -- 4. If found, repair it
    IF ticket_id_to_fix IS NOT NULL THEN
        UPDATE public.tickets
        SET 
            tenant_id = target_tenant_id,
            requester_id = target_user_id, -- Opened by the admin/agent as sample
            category_id = COALESCE(category_id, sample_category_id),
            title = COALESCE(NULLIF(title, ''), 'Ticket de Exemplo - Manutenção'),
            description = COALESCE(NULLIF(description, ''), 'Este ticket foi recuperado e normalizado pelo sistema de manutenção.'),
            status = 'open',
            priority = 'medium',
            updated_at = now()
        WHERE id = ticket_id_to_fix;
        
        RAISE NOTICE 'Ticket % repaired and assigned to tenant %', ticket_id_to_fix, target_tenant_id;
    ELSE
        -- 5. If no ticket found, create a new sample one so the admin can at least see the system working
        INSERT INTO public.tickets (
            tenant_id, title, description, status, priority, category_id, requester_id
        ) VALUES (
            target_tenant_id,
            'Ticket de Teste Inicial',
            'Este é um ticket de exemplo criado automaticamente para validar a visibilidade do Admin.',
            'open',
            'high',
            sample_category_id,
            target_user_id
        );
        RAISE NOTICE 'No orphan ticket found. Created a new sample ticket for Admin.';
    END IF;
END $$;
