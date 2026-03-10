# Phase 4: Knowledge Base - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Atendentes e admins podem criar, editar e publicar artigos KB organizados por categoria, incluindo converter conversas de tickets em artigos. A KB e acessada via rota propria /desk/knowledge. Solicitantes consomem artigos publicados pelo portal (ja coberto na Phase 3). Admin de categorias e Phase 5. Busca global ja inclui artigos KB (Phase 2).

</domain>

<decisions>
## Implementation Decisions

### Editor de artigos
- Pagina dedicada full-width em /desk/knowledge/[id]/edit — fora do layout 4 colunas do Desk
- Layout: editor Tiptap ocupa area principal, sidebar de propriedades a direita (categoria, status, autor, views, data criacao)
- Header do editor: botao "Voltar", titulo inline, botao "Visualizar" (preview como solicitante veria), indicador auto-save
- Titulo editavel inline estilo Notion — texto grande editavel direto no topo do editor, sem campo separado
- Toolbar Tiptap: mesma da Phase 1 (bold, italic, underline, imagem, anexo, codigo) + headings (H1, H2, H3) para estruturar artigos
- Auto-save com indicador "Salvo" / "Salvando..." no header. Sem botao salvar manual
- Botao "Visualizar" no header abre preview read-only do artigo como o solicitante veria no portal

### Ticket-to-KB (Add to KB)
- Botao "Adicionar ao KB" no menu de acoes (...) do detalhe do ticket — discreto, nao polui interface
- Fluxo de conversao: Claude's discretion (pre-preencher e deixar editar, ou selecionar mensagens)
- Navegacao apos clicar: Claude's discretion (redirecionar ou nova aba)
- Artigo criado via "Add to KB" mantem link visivel ao ticket de origem na sidebar de propriedades ("Criado a partir do ticket #123" com link clicavel)

### Organizacao & navegacao
- Rota separada /desk/knowledge — fora do layout 4 colunas, pagina propria
- Pagina principal: tabela com colunas (titulo, categoria, status, autor, data, views)
- Tabela ordenavel por coluna
- Busca no topo usando FTS Portuguese (reutiliza search_knowledge_articles RPC, adaptada para incluir drafts para atendentes/admins)
- Filtro de status (draft/published) no header da tabela
- Botao "+ Novo Artigo" no header
- Clicar num artigo abre visualizacao read-only primeiro. Botao "Editar" leva ao editor
- Categoria obrigatoria ao publicar (draft pode ficar sem categoria, category_id ja e nullable no banco)

### Fluxo publish/draft
- Mecanismo de publicacao: Claude's discretion (toggle na sidebar ou botao no header)
- Atendentes e admins podem publicar artigos (sem restricao de role entre os dois)
- Badge colorido na tabela: verde "Publicado" e cinza "Rascunho"
- Ao despublicar: solicitantes que acessam o link veem pagina "Artigo indisponivel" amigavel

### Claude's Discretion
- Fluxo exato da conversao Ticket-to-KB (pre-preencher vs selecionar mensagens)
- Navegacao apos "Add to KB" (redirecionar vs nova aba)
- Mecanismo de publicacao (toggle sidebar vs botao header)
- Loading states e skeletons
- Animacoes e transicoes
- Layout responsivo/mobile
- Paginacao ou scroll infinito na tabela de artigos

</decisions>

<specifics>
## Specific Ideas

- Editor estilo Notion com titulo inline editavel — foco na escrita limpa
- Tabela de artigos estilo painel administrativo com colunas ordenaveis
- Preview mostra artigo como solicitante veria no portal — garante qualidade antes de publicar
- Link de rastreabilidade ticket -> artigo KB para historico de como o conhecimento foi gerado

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- Tiptap editor (Phase 1): Reutilizar configuracao base, adicionar extensao de headings (H1-H3)
- `table` (shadcn): Para tabela de artigos com colunas ordenaveis
- `badge` (shadcn): Para badges de status (published/draft)
- `button`, `select`, `dialog` (shadcn): Para formularios e acoes
- `skeleton` (shadcn): Para loading states
- `sonner` (Toaster): Para toasts de confirmacao
- `dropdown-menu` (shadcn): Para menu de acoes do ticket ("Add to KB")

### Established Patterns
- Fontes: Sora (display), DM Sans (body) — ja configuradas
- next-safe-action v8 para server actions (CRUD de artigos)
- RLS via organization_id no JWT — atendentes/admins veem todos os artigos do tenant
- `getTenantId` helper em `src/lib/get-tenant-id.ts`
- Tipos: `KnowledgeArticle`, `CreateArticleInput`, `UpdateArticleInput`, `ArticleSearchResult` em src/types/knowledge.ts

### Integration Points
- Tabela `knowledge_articles` com FTS Portuguese, RLS, search RPC, view counter (migration existente)
- `search_knowledge_articles` RPC — precisa adaptar para incluir drafts quando chamada por atendentes/admins
- `increment_article_views` RPC — contagem de visualizacoes
- Tabela `categories` compartilhada com tickets
- Supabase Storage bucket para imagens/anexos dos artigos (tenant-scoped)
- Menu de acoes do ticket (Phase 1) — adicionar opcao "Adicionar ao KB"

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 04-knowledge-base*
*Context gathered: 2026-03-10*
