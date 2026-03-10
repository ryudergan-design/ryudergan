# Phase 1: Desk Shell & Ticket Core - Context

**Gathered:** 2026-03-09
**Status:** Ready for planning

<domain>
## Phase Boundary

Agents can navigate a 4-column workspace, create and manage tickets, compose public/internal messages with rich text, view conversation timelines, and attach files. This is the product identity — the core Desk experience. Filters, saved views, bulk actions, portal, KB, SLA, realtime collaboration, and theme toggle are all separate phases.

</domain>

<decisions>
## Implementation Decisions

### Layout 4 Colunas
- Sidebar de icones fixa e estreita (~60px), fundo navy permanente (independente do tema), icones empilhados verticalmente com indicador azul no item ativo
- Itens da sidebar: Home/Desk, Tickets, Dashboard no topo; Config e Avatar do usuario na base
- Paineis internos (views ~220px, lista ~350px, detalhe flex-1) com resize livre via drag handles — usar componente shadcn `resizable`
- Clique num ticket na lista carrega detalhe na coluna 4 sem navegacao de pagina (shallow routing para /desk/tickets/[id])
- Quando nenhum ticket selecionado, painel de detalhe mostra KPIs rapidos (tickets abertos, pendentes, resolvidos hoje)
- Topbar com: logo I9 Desk a esquerda, campo de busca global no centro, botao "+ Novo Ticket" e avatar do usuario a direita
- Painel de Views mostra views padrao com contadores: Meus Tickets, Atrasados, Alta Prioridade, Nao Atribuidos, Todos (views customizadas ficam para Fase 2)

### Composer Rich Text
- Editor Tiptap (baseado em ProseMirror) — headless, estilizado com Tailwind, suporte a markdown shortcuts
- Alternancia entre resposta publica e nota interna via abas no topo do composer ("Resposta" e "Nota Interna")
- Nota interna muda fundo do composer para amarelo claro (estilo Zendesk)
- Campos To/Cc aparecem somente na aba "Resposta" (nao na nota interna). To pre-preenchido com email do solicitante
- Templates/respostas prontas: botao na toolbar abre popover com lista buscavel de templates. Clicar insere texto no editor
- Toolbar de formatacao: bold, italic, underline, imagem, anexo, codigo, template
- Draft auto-save com indicador "Rascunho salvo"

### Timeline & Comentarios
- Timeline cronologica misturada: comentarios e eventos (mudanca de status, atribuicao) na mesma timeline
- Eventos compactos (1 linha com icone), comentarios como cards maiores com avatar, nome, data e conteudo
- Notas internas com fundo amarelo claro + icone de cadeado, respostas publicas com fundo branco/normal
- Ordem: mais antigo no topo, mais recente na base. Composer fica abaixo da timeline. Auto-scroll para baixo ao abrir ticket
- Anexos como cards com preview: imagens mostram thumbnail inline, outros arquivos mostram card com icone do tipo, nome, tamanho e botao download
- Entradas da timeline podem ser colapsadas/expandidas

### Fluxo de Criacao de Ticket
- Botao "+ Novo" no topbar abre modal/dialog com formulario (titulo, descricao, prioridade, categoria)
- Apos criar: modal fecha, ticket aparece na lista e e auto-selecionado no painel de detalhe. Toast de confirmacao

### Sidebar de Propriedades do Ticket
- Posicionada a direita do detalhe (~280px), dentro da coluna 4 do layout
- Topo: campos editaveis — status, prioridade, atribuido, categoria, departamento, data limite, tags (com autocomplete)
- Abaixo: secoes colapsiveis — Tarefas, Tickets Relacionados, Historico

### Upload de Arquivos
- Drag-and-drop sobre o composer ativa zona de drop visual + botao de clip na toolbar
- Imagens aparecem inline no editor Tiptap, outros arquivos como chips removiveis abaixo do texto
- Arquivos armazenados no Supabase Storage com escopo por tenant

### Claude's Discretion
- Responsividade mobile/tablet — Claude decide a melhor abordagem de colapso progressivo
- Loading skeletons e estados de carregamento
- Espacamento e tipografia exatos
- Tratamento de erros
- Animacoes e transicoes

</decisions>

<specifics>
## Specific Ideas

- Layout inspirado no Capacity Helpdesk — 4 colunas horizontais, sidebar navy
- Notas internas com visual amarelo estilo Zendesk/Freshdesk (padrao da industria)
- Busca global no topbar (Phase 1 mostra o campo, funcionalidade completa na Phase 2)
- Views padrao com badge contadores ja na Phase 1 (filtragem real e views customizadas na Phase 2)

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `resizable` (shadcn): Para os paineis redimensionaveis do layout 4 colunas
- `sidebar` (shadcn): Base para a sidebar de icones
- `card`, `avatar`, `badge`: Para ticket cards, avatares de usuarios, badges de status/prioridade
- `dialog`: Para modal de criacao de ticket
- `command`: Para busca de templates no composer
- `tabs`: Para abas Resposta/Nota Interna no composer
- `collapsible`: Para secoes colapsiveis na sidebar de propriedades
- `select`, `calendar`, `popover`: Para campos da sidebar de propriedades
- `skeleton`: Para loading states
- `sonner` (Toaster): Ja configurado para toasts de confirmacao
- `chip`: Para tags e anexos

### Established Patterns
- Fontes: Sora (display), DM Sans (body), JetBrains Mono (code) — ja configuradas no layout.tsx
- Auth via Supabase com JWT claims (organization_id, user_role)
- RLS helpers: `requesting_org_id()`, `requesting_user_role()`, `is_i9_member()`
- Middleware com role-based routing: `/desk` para atendentes, admins acessam tudo
- next-safe-action v8 para server actions
- `getTenantId` helper em `src/lib/get-tenant-id.ts` (precisa otimizar para ler JWT ao inves de consultar DB)

### Integration Points
- Route group `(desk)` em `src/app/(desk)/` — ponto de entrada do workspace
- Layout raiz ja tem Toaster configurado
- DB schema completo: tickets, ticket_comments, ticket_history, departments, categories com RLS
- Tipos TypeScript em `src/types/tickets.ts` com statuses/priorities em pt-BR
- Supabase Storage bucket para attachments (migration existe)
- `category_id` nullable migration aplicada (20260309000002)

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-desk-shell-ticket-core*
*Context gathered: 2026-03-09*
