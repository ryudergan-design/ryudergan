# Phase 2: Filters, Views & Bulk Actions - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Agents can efficiently find, filter, and batch-manage tickets through saved views, search, and bulk operations. This phase adds filtering, custom views, bulk actions, and global search to the Desk workspace built in Phase 1. Requester portal, KB, SLA, realtime collaboration, and theme toggle are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Barra de filtros
- Dropdowns inline no header da lista de tickets: status, prioridade, atribuido, periodo de data
- Todos os dropdowns sao multi-select (permite marcar multiplos valores, ex: Status = Aberto + Em andamento)
- Dropdown com filtro ativo muda visual (fundo azul claro) e mostra contador de valores selecionados
- Botao "Limpar filtros" aparece quando ha filtros ativos
- Campo de busca textual no header da lista (FILT-02) — busca local na lista
- Apenas 4 filtros nesta fase: status, prioridade, atribuido, data. Categoria e departamento ficam para depois

### Views salvas
- Fluxo de criacao: atendente aplica filtros, clica "Salvar como view", da um nome, view aparece no painel lateral
- Views customizadas sao pessoais (cada atendente ve so as suas)
- Gerenciamento via menu de contexto (icone tres pontos no hover): Renomear, Editar filtros, Excluir
- Todas as views (padrao e customizadas) mostram badge com contagem de tickets
- Views padrao ja existem da Phase 1 (Meus Tickets, Atrasados, Alta Prioridade, Nao Atribuidos, Todos)
- Views customizadas aparecem abaixo das padrao no painel, separadas por divisor

### Acoes em massa
- Checkboxes sempre visiveis a esquerda de cada ticket na lista
- Checkbox no header para "Selecionar todos" da pagina visivel
- Banner estilo Gmail apos selecionar todos: "Selecionar todos os N tickets desta view?"
- Barra de acoes flutuante na base da lista quando ha selecao (anima entrada)
- Barra mostra: "X selecionados" + botoes de acao (Status, Atribuir, Prioridade) + botao cancelar
- Todas as acoes em massa requerem dialog de confirmacao antes de executar
- Acoes disponiveis: alterar status, reatribuir, alterar prioridade (BULK-02, BULK-03, BULK-04)

### Busca global (Command Palette)
- Atalho Ctrl+K abre modal centralizado (command palette) sobre o conteudo
- Campo de busca no topbar tambem aciona o mesmo palette ao clicar
- Estado vazio (sem digitar): mostra "Recentes" (tickets visitados) e "Acoes" (Novo Ticket, Configuracoes, etc)
- Ao digitar: resultados categorizados — secao TICKETS e secao ARTIGOS KB com snippets
- Busca usa full-text search com configuracao Portuguese (FTS ja existe no banco)
- Selecionar resultado navega direto: ticket abre no painel de detalhe, artigo KB navega para pagina
- Palette fecha automaticamente apos selecao
- Navegacao por teclado: setas para mover, Enter para selecionar, Esc para fechar

### Claude's Discretion
- Nivel de detalhe dos snippets nos resultados de busca (highlight do termo vs so titulo+metadados)
- Debounce da busca (tempo de espera antes de fazer query)
- Animacoes de entrada/saida do command palette e barra de acoes
- Loading states durante busca e acoes em massa
- Limite de resultados no palette vs "Ver todos os resultados"
- Armazenamento de itens recentes (localStorage vs DB)

</decisions>

<specifics>
## Specific Ideas

- Dropdowns de filtro estilo Linear/Zendesk — compactos, inline no header
- Barra de acoes em massa flutuante estilo Linear/Notion — elegante, nao invasiva
- Command palette estilo Linear/Notion/VS Code — modal centralizado, atalho Ctrl+K
- Banner "Selecionar todos da view" estilo Gmail — aparece apos selecionar todos da pagina
- Menu de contexto nas views customizadas — icone tres pontos aparece no hover

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `command` (shadcn): Base para o command palette — ja implementa busca, grupos, navegacao por teclado
- `select` (shadcn): Para dropdowns de filtro (precisa adaptar para multi-select)
- `popover` (shadcn): Para menus de contexto e dropdowns customizados
- `checkbox` (shadcn): Para selecao de tickets na lista
- `dialog` (shadcn): Para confirmacao de acoes em massa e "Salvar como view"
- `badge` (shadcn): Para contadores nas views
- `chip` (shadcn): Para indicadores de filtros ativos
- `calendar` (shadcn): Para filtro de periodo de data
- `dropdown-menu` (shadcn): Para menu de contexto das views (Renomear, Editar, Excluir)

### Established Patterns
- Fontes: Sora (display), DM Sans (body) — ja configuradas
- next-safe-action v8 para server actions (criar/editar/excluir views, acoes em massa)
- RLS via organization_id no JWT — todas as queries filtram por tenant
- `getTenantId` helper em `src/lib/get-tenant-id.ts`
- Tipos TypeScript em `src/types/tickets.ts` com TICKET_STATUSES e TICKET_PRIORITIES
- Tipos de busca em `src/types/search.ts` (SearchItem, GlobalSearchResult, RecentItem, QuickAction)

### Integration Points
- Painel de views (coluna 2 do layout) — Phase 1 ja renderiza views padrao com contadores
- Header da lista de tickets (coluna 3) — Phase 1 ja tem campo de busca placeholder
- Topbar com campo de busca — Phase 1 ja tem o campo, Phase 2 torna funcional
- FTS columns: `tickets.fts` (Portuguese) e `user_profiles.fts` (simple) com GIN indexes
- KB articles FTS: `knowledge_articles.fts` com GIN index (migration existente)
- Tabela de views customizadas: precisa criar migration (saved_views com user_id, name, filters JSON)

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 02-filters-views-bulk-actions*
*Context gathered: 2026-03-10*
