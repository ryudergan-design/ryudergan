# Summary: Portal Layout & RLS Fixes (03-01)

Implementada a fundação do Portal do Solicitante, incluindo correções críticas de segurança (RLS) e a interface inicial de navegação.

## Accomplishments

### Security & Infrastructure
- **Correção de RLS no Storage:** Atualizadas as políticas do bucket `attachments` para usar o `organization_id` extraído diretamente da raiz do JWT, corrigindo o erro de acesso negado (403).
- **Correção de Papéis na KB:** Ajustadas as políticas de RLS da Base de Conhecimento para utilizar os nomes de papéis em português (`solicitante` e `atendente`), garantindo que os usuários vejam apenas artigos publicados.

### Portal UI Shell
- **Portal Layout:** Criado o layout principal com tema escuro personalizado (I9 Brand), fundo com efeitos de néon e partículas (fiel ao design do i9 Desk).
- **Portal Header:** Implementado cabeçalho fixo com logo, links de navegação ("Meus Tickets", "Base de Conhecimento") e menu de usuário com avatar e logout.
- **Home Dashboard:** Página inicial com contadores automáticos de chamados (Abertos vs. Resolvidos), links rápidos e lista de tickets recentes.
- **Ticket List:** Página de listagem completa de chamados do solicitante, com suporte a filtros via URL e cartões de ticket responsivos.

## Technical Details

### Files Created/Modified
- `supabase/migrations/20260310000001_fix_storage_rls.sql`: Correção RLS Storage.
- `supabase/migrations/20260310000002_fix_kb_rls_roles.sql`: Correção RLS KB Roles.
- `src/app/(portal)/layout.tsx`: Layout shell do portal com guard de autenticação.
- `src/app/(portal)/portal/page.tsx`: Dashboard do solicitante (Server Component).
- `src/app/(portal)/portal/tickets/page.tsx`: Listagem de tickets do solicitante (Server Component).
- `src/components/portal/portal-header.tsx`: Header fixo com navegação e menu.
- `src/components/portal/ticket-card.tsx`: Card de exibição do ticket.

## Verification Results
- Layout visual verificado (estilo DM Sans, cores #03DDDD e #E8F4FF).
- Consultas ao Supabase integradas e filtradas por `requester_id`.
- Migrações SQL prontas para aplicação em produção.
