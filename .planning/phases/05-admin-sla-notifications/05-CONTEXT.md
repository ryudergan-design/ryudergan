# Phase 5: Admin, SLA & Notifications - Context

**Gathered:** 2026-03-10
**Status:** Ready for planning

<domain>
## Phase Boundary

Admins podem gerenciar usuarios, departamentos, categorias, politicas SLA, horario comercial, canned templates e configuracoes de notificacao. Tickets exibem badges SLA com barra de progresso e timers que pausam fora do horario comercial. Emails sao enviados via Resend para eventos-chave configuraveis. A area admin e acessada em /admin com sidebar lateral propria. Automacoes, relatorios, realtime e theme toggle sao fases separadas.

</domain>

<decisions>
## Implementation Decisions

### Layout & navegacao admin
- Sidebar lateral navy (mesmo estilo do Desk) com icones + labels: Usuarios, Departamentos & Categorias, SLA, Horario Comercial, Templates, Notificacoes
- Pagina inicial /admin com dashboard resumo: cards com contadores (X usuarios, X departamentos, X categorias, X politicas SLA)
- Admin pode alternar entre /desk e /admin: link "Voltar ao Desk" na base da sidebar admin + icone "Admin" na sidebar do Desk
- Middleware ja permite admin acessar tanto /desk quanto /admin

### Gestao de usuarios (ADMN-01, ADMN-02)
- Duas formas de criar usuario: convite por email (Supabase inviteUserByEmail) OU criacao direta com senha temporaria. Admin escolhe no formulario
- Tabela de usuarios com colunas: Nome, Email, Role, Status, Departamento, Ultimo acesso
- Desativar usuario = soft delete: campo `is_active` no user_profiles (precisa migration). Usuario inativo nao consegue logar mas dados permanecem. Pode ser reativado
- Admin pode alterar role de qualquer usuario via dropdown na edicao, com dialog de confirmacao antes de salvar

### Departamentos & Categorias (ADMN-03, ADMN-04)
- Uma entrada na sidebar: "Departamentos & Categorias"
- Pagina unica com 2 tabs: aba Departamentos e aba Categorias
- CRUD completo para ambos (criar, editar, excluir) via tabelas com acoes inline
- Tabelas ja existem no banco: departments (name, description, color, tenant_id) e categories (name, description, department_id, sla_policy_id, color, tenant_id)

### Politicas SLA (SLA-01, SLA-02)
- Pagina de listagem de politicas SLA com tabela: nome, descricao, status (ativo/inativo), acoes
- Formulario de criacao/edicao: nome, descricao + grid 4x2 (Urgente/Alta/Media/Baixa x Tempo Resposta/Tempo Resolucao) em horas/minutos
- Estrutura JSONB priority_times ja existe no banco: { "urgent": { "response_minutes": N, "resolution_minutes": N }, ... }
- Admin pode ativar/desativar politicas SLA (campo is_active)
- Horario comercial: pagina separada na sidebar com config de hora inicio, hora fim, dias da semana, timezone. Tabela business_hours_config ja existe (1 registro por tenant)

### Badges SLA nos tickets (SLA-03, SLA-04)
- Na lista de tickets: mini barra de progresso colorida (verde -> amarelo -> vermelho) mostrando quanto tempo ja passou vs total
- Na sidebar de propriedades do detalhe: secao colapsivel "SLA" com:
  - Barra de progresso para tempo de resposta + tempo restante
  - Barra de progresso para tempo de resolucao + tempo restante
  - Nome da politica SLA aplicada
  - Horario comercial vigente
- Timer SLA pausa automaticamente quando status = 'awaiting_client' (usa campos sla_paused_at e sla_elapsed_paused)
- Timer resume quando status volta para 'open' ou 'in_progress'
- Badge mostra icone de pausa quando timer esta pausado
- Cores: verde (>50% tempo restante), amarelo (25-50%), vermelho (<25% ou estourado)

### Canned templates (SETT-01)
- CRUD simples no admin: tabela de templates com nome e conteudo (texto)
- Categoria opcional para organizar templates
- Precisa criar migration para tabela canned_templates (name, content, category, tenant_id)
- Atendentes usam no composer do Desk (Phase 1 ja preve botao de template)

### Notificacoes por email (SETT-02, SETT-03)
- Provider: Resend com React Email para templates
- 4 eventos que disparam email: ticket criado, ticket atribuido, nova resposta, ticket resolvido
- Templates de email editaveis pelo admin: admin pode customizar titulo e corpo de cada template de notificacao. Requer editor simples no admin + armazenamento no banco (tabela email_templates ou similar)
- Configuracao via matriz de toggles: tabela com linhas = eventos (criado, atribuido, respondido, resolvido, SLA warning, SLA estourado) e colunas = canais (email, in-app). Toggle on/off individual
- Precisa criar migration para notification_settings (tenant_id, event_type, email_enabled, in_app_enabled)
- Tabela notifications ja existe para in-app (criada na migration SLA breach cron)

### Claude's Discretion
- Design exato dos cards do dashboard admin
- Loading states e skeletons das tabelas
- Animacoes e transicoes
- Layout responsivo/mobile da area admin
- Formato exato do editor de templates de email (textarea vs rich text simples)
- Debounce e otimizacao dos timers SLA no frontend
- Estilo visual exato das barras de progresso SLA

</decisions>

<specifics>
## Specific Ideas

- Sidebar admin navy consistente com o Desk — mesma identidade visual
- Dashboard admin com cards resumo estilo stat-cards (componente stat-card.tsx ja existe)
- Departamentos e categorias na mesma pagina com tabs — menos poluicao na sidebar
- Barra de progresso SLA na lista de tickets — visual compacto e informativo
- Secao SLA na sidebar do detalhe com barras duplas (resposta + resolucao)
- Matriz de notificacoes estilo Zendesk/Linear — toggles por evento x canal
- Templates de email editaveis pelo admin — flexibilidade sem complexidade excessiva

</specifics>

<code_context>
## Existing Code Insights

### Reusable Assets
- `sidebar` (shadcn): Base para sidebar admin navy
- `table` (shadcn): Para tabelas de usuarios, departamentos, categorias, SLA, templates
- `tabs` (shadcn): Para aba Departamentos/Categorias
- `card`, `stat-card` (shadcn): Para dashboard resumo admin
- `dialog` (shadcn): Para modais de criacao/edicao e confirmacao
- `form`, `input`, `select`, `textarea` (shadcn): Para formularios
- `switch` (shadcn): Para toggles da matriz de notificacoes
- `badge` (shadcn): Para status ativo/inativo
- `progress` (shadcn): Para barras de progresso SLA
- `calendar` (shadcn): Para config de horario comercial
- `dropdown-menu` (shadcn): Para acoes em tabelas
- `collapsible` (shadcn): Para secao SLA na sidebar do ticket

### Established Patterns
- Fontes: Sora (display), DM Sans (body) — ja configuradas
- next-safe-action v8 para server actions (CRUD de todas entidades)
- RLS via organization_id no JWT — todas as queries filtram por tenant
- `getTenantId` helper em `src/lib/get-tenant-id.ts`
- Middleware com role-based routing: admin acessa /desk e /admin

### Integration Points
- Route group `(admin)` em `src/app/(admin)/` — precisa criar layout com sidebar
- Tabelas existentes: departments, categories, sla_policies, business_hours_config, notifications, audit_logs, system_settings, user_profiles
- Tabelas a criar: canned_templates, notification_settings, email_templates (ou campo em notification_settings)
- Migration necessaria: is_active em user_profiles, canned_templates, notification_settings
- SLA fields em tickets: sla_policy_id, sla_response_due_at, sla_resolution_due_at, sla_paused_at, sla_elapsed_paused, sla_response_status, sla_resolution_status
- pg_cron job check_sla_breaches ja existe para detectar estouros a cada 5 min
- Sidebar do ticket (Phase 1) precisa de nova secao colapsivel "SLA"
- Lista de tickets (Phase 1) precisa de coluna/badge com barra de progresso SLA

</code_context>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 05-admin-sla-notifications*
*Context gathered: 2026-03-10*
