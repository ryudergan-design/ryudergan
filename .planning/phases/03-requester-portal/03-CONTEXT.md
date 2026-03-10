# Phase 3: Requester Portal - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Solicitantes podem criar tickets, acompanhar status, responder mensagens de atendentes, avaliar resolucoes (CSAT 1-5), e navegar artigos da Knowledge Base — tudo via uma interface simplificada com header + conteudo. O portal e acessado em /portal e restrito ao role `solicitante` (middleware ja roteia). Realtime, SLA badges, admin, e edicao de KB sao fases separadas.

</domain>

<decisions>
## Implementation Decisions

### Layout & navegacao
- Layout: header fixo no topo + conteudo abaixo (sem sidebar)
- Header: logo I9 a esquerda, links de navegacao (Meus Tickets, Base de Conhecimento) no centro, avatar do usuario + dropdown (Minha Conta, Sair) a direita
- Navegacao por pagina (nao split view): lista e uma pagina, clicar num ticket navega para /portal/tickets/[id] como pagina completa. Botao voltar no detalhe
- Home do portal (/portal): dashboard leve com cards resumo (X abertos, X resolvidos) + tickets recentes + link para KB

### Criacao de ticket
- Pagina dedicada /portal/tickets/new (nao modal) — mais espaco para formulario e sugestoes KB
- Campos: titulo, descricao (textarea simples, sem rich text), categoria (select)
- Prioridade NAO selecionavel pelo solicitante — todo ticket do portal comeca como 'Media'. Atendente ajusta depois
- Upload de anexos via drag-and-drop + botao de clip (mesmo padrao Phase 1)
- Apos criar: redireciona para detalhe do ticket recem-criado com toast de confirmacao

### Deflexao KB (PORT-06)
- Ao digitar 3+ caracteres no campo titulo, dropdown de artigos sugeridos aparece abaixo do campo
- Clicar num artigo abre em nova aba/modal para leitura
- Se o artigo resolve o problema, usuario pode desistir de abrir ticket

### Detalhe do ticket & respostas
- Pagina /portal/tickets/[id] com layout vertical: metadados no topo (titulo, status badge, prioridade, data criacao, categoria), timeline abaixo, composer na base
- Timeline mostra apenas mensagens publicas — notas internas filtradas (is_internal = false)
- Ordem: mais antigo no topo, mais recente na base (consistente com Phase 1)
- Composer de resposta: textarea simples + botao de clip para anexos + drag-and-drop (PORT-04)
- Politica de reopen: ticket 'Resolvido' permite resposta (status volta para 'Aberto' automaticamente). Ticket 'Fechado' desabilita composer com mensagem "Este chamado foi encerrado"

### Lista de tickets
- Cards simples: titulo, badge de status colorido, data de criacao
- Ordenados por mais recente primeiro
- Botao '+ Novo Chamado' no topo da lista

### CSAT (PORT-08)
- Quando solicitante abre ticket com status 'Resolvido' e sem avaliacao, banner aparece no topo do detalhe convidando a avaliar
- Componente: 5 estrelas clicaveis (1-5) + campo de comentario opcional que aparece apos selecionar nota
- Botao 'Enviar avaliacao' confirma
- Apos enviar: banner muda para "Obrigado pela avaliacao!" com a nota mostrada. Nao editavel depois
- Tipo CsatRating e CsatSubmission ja existem em src/types/csat.ts. Tabela csat_ratings com migration pronta

### Knowledge Base no portal (PORT-07)
- Pagina dedicada /portal/knowledge com categorias e campo de busca
- Solicitante pode explorar artigos antes de abrir ticket
- Link "Base de Conhecimento" no header do portal

### Claude's Discretion
- Estilo visual exato dos cards de ticket na lista
- Loading states e skeletons
- Animacoes e transicoes
- Layout responsivo/mobile
- Estilo do dropdown de sugestoes KB
- Paginacao ou scroll infinito na lista de tickets
- Design da pagina de KB (grid de categorias, lista de artigos)

</decisions>

<specifics>
## Specific Ideas

- Portal segue mesmo estilo visual do Desk mas simplificado (PROJECT.md + PORT-05)
- Formulario de criacao com sugestoes KB inline — deflexao antes de abrir ticket
- Textarea simples (sem Tiptap) para descricao e respostas — solicitante nao precisa de rich text
- Reopen automatico ao responder ticket resolvido — comportamento padrao de helpdesks

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `card`, `avatar`, `badge` (shadcn): Para cards de ticket, avatar no header, badges de status/prioridade
- `dialog` (shadcn): Para modal de artigo KB ao clicar sugestao
- `select` (shadcn): Para campo de categoria no formulario
- `textarea` (shadcn): Para descricao e composer de resposta
- `skeleton` (shadcn): Para loading states
- `sonner` (Toaster): Ja configurado para toasts
- `button`, `input`, `label`, `form` (shadcn): Componentes base do formulario
- `navigation-menu` (shadcn): Para links do header do portal

### Established Patterns
- Fontes: Sora (display), DM Sans (body) — ja configuradas no layout.tsx
- Auth via Supabase com JWT claims (organization_id, user_role)
- Middleware roteia `solicitante` para /portal e bloqueia acesso a /desk e /admin
- next-safe-action v8 para server actions
- `getTenantId` helper em `src/lib/get-tenant-id.ts`
- Tipos: `Ticket`, `TicketComment`, `TimelineEntry` em src/types/tickets.ts
- Tipos: `CsatRating`, `CsatSubmission` em src/types/csat.ts
- TICKET_STATUSES e TICKET_PRIORITIES com labels pt-BR

### Integration Points
- Route group `(portal)` em `src/app/(portal)/` — nao existe ainda, precisa criar (ou reutilizar a pasta deletada)
- DB schema: tickets, ticket_comments, ticket_history com RLS por tenant
- Tabela csat_ratings (migration 20260307000005)
- knowledge_articles com FTS Portuguese (para busca e sugestoes)
- Supabase Storage bucket para attachments tenant-scoped
- `category_id` nullable (migration 20260309000002) — compativel com criacao sem categoria

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-requester-portal*
*Context gathered: 2026-03-10*
