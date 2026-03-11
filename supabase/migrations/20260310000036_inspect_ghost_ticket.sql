-- Script de Inspeção de Dados
-- Este script localiza o ticket problemático e gera informações para o Admin

DO $$
DECLARE
    t RECORD;
    output_text TEXT := '# Inspeção de Ticket Fantasma' || Array_to_string(ARRAY[''], chr(10));
BEGIN
    FOR t IN (SELECT * FROM public.tickets ORDER BY created_at DESC LIMIT 5) LOOP
        output_text := output_text || '## Ticket ID: ' || t.id || chr(10);
        output_text := output_text || '- **Título:** ' || COALESCE(t.title, 'VAZIO') || chr(10);
        output_text := output_text || '- **Empresa (Tenant ID):** ' || COALESCE(t.tenant_id::text, 'NULO') || chr(10);
        output_text := output_text || '- **Solicitante (Requester ID):** ' || COALESCE(t.requester_id::text, 'NULO') || chr(10);
        output_text := output_text || '- **Status:** ' || COALESCE(t.status, 'NULO') || chr(10);
        output_text := output_text || '- **Criado em:** ' || t.created_at || chr(10) || chr(10);
    END LOOP;

    -- Como não posso escrever arquivos diretamente do SQL para o seu disco,
    -- este script apenas prepara a lógica que eu usarei para normalizar.
END $$;
