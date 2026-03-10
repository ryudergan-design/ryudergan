# I9 Desk

## What This Is

Sistema de helpdesk multi-tenant completo para gerenciamento de chamados de suporte. Possui 3 interfaces: Desk (atendentes), Portal (solicitantes) e Admin (gestores). Construido com Next.js 14 App Router, Supabase (auth, DB, storage, realtime) e Tailwind CSS. O design segue um layout de 4 colunas no Desk inspirado em ferramentas como Capacity/Zendesk.

## Core Value

Atendentes conseguem visualizar, responder e colaborar em tickets de suporte de forma eficiente atraves de uma interface fluida com layout multi-painel, colaboracao real-time e knowledge base integrada.

## Requirements

### Validated

- &check; Autenticacao com email/senha, magic link e forgot password — existente
- &check; Multi-tenancy com RLS via organization_id no JWT — existente
- &check; Role-based routing (admin, atendente, solicitante) — existente
- &check; Schema SQL completo (tickets, SLA, knowledge, audit, automations, CSAT, search, reports) — 23 migrations

### Active

- [ ] Layout 4 colunas do Desk (icon sidebar + views + ticket list + detalhe)
- [ ] Topbar global com busca, logo e acoes
- [ ] Painel de views com views padrao e customizadas
- [ ] Lista de tickets com busca, filtros, badges de status/prioridade
- [ ] Detalhe do ticket com composer (public reply / private comment)
- [ ] Campos To/Cc no composer com avatar e remocao
- [ ] Toolbar do composer (bold, italic, upload, template, etc.)
- [ ] Painel direito de propriedades (priority, assigned, project, type, due date, tags)
- [ ] Secoes colapsiveis no painel direito (Tasks, Linked Tickets, History)
- [ ] Colaboracao real-time entre atendentes via Supabase Realtime
- [ ] Banner de colaboracao mostrando quem esta editando + Take Control
- [ ] Indicadores de colaboracao em campos individuais (borda laranja + avatar)
- [ ] Portal do solicitante (mesmo estilo do Desk simplificado)
- [ ] Abertura de chamado pelo portal
- [ ] Acompanhamento de tickets pelo solicitante
- [ ] Admin — CRUD de usuarios e equipes/departamentos
- [ ] Admin — Gerenciamento de categorias e politicas SLA
- [ ] Admin — Dashboard de relatorios com KPIs e graficos
- [ ] Admin — Configuracoes gerais (horario comercial, templates, automacoes, notificacoes)
- [ ] Knowledge Base completa (artigos, categorias, busca, sugestoes)
- [ ] Criacao de artigo KB a partir do ticket (Add to KB)
- [ ] Sugestoes automaticas de KB no portal do solicitante
- [ ] Light mode como padrao + toggle dark mode
- [ ] Historico de conversas no detalhe do ticket (mensagens + attachments)

### Out of Scope

- Chat real-time entre usuarios — complexidade alta, nao e helpdesk core
- App mobile nativo — web-first, responsivo depois
- OAuth/SSO (Google, GitHub) — email/senha + magic link suficiente pro v1
- Video calls integrados — fora do escopo de helpdesk
- IA/chatbot automatico — v2+
- Multi-idioma/i18n — portugues apenas no v1

## Context

O projeto ja possui infraestrutura completa:
- Next.js 14.2.35 com App Router e route groups configurados
- Supabase com auth, RLS, JWT hook injetando org_id e role
- 52 componentes shadcn/ui prontos
- 23 migrations SQL cobrindo: organizations, user_profiles, tickets, SLA, knowledge, audit logs, automations, CSAT, search FTS, reports
- Middleware com role-based routing funcionando
- Login completo (email/senha, magic link, forgot password)
- Fontes: Sora (display), DM Sans (body), JetBrains Mono (code)
- Dev server roda na porta 3001

O design do Desk e inspirado no Capacity Helpdesk com layout de 4 colunas horizontais. O portal do solicitante segue o mesmo estilo visual simplificado.

## Constraints

- **Stack**: Next.js 14 App Router + React 18 + TypeScript + Supabase + Tailwind CSS + shadcn/ui
- **Multi-tenant**: Toda query deve filtrar por tenant_id via RLS
- **Realtime**: Usar Supabase Realtime (channels/presence) para colaboracao
- **Tema**: Light mode padrao com toggle dark mode, sidebar navy em ambos
- **Performance**: Listas de tickets devem suportar 2000+ registros com virtualizacao
- **Porta**: Dev server em localhost:3001 (porta 3000 ocupada)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Direto no Next.js (sem prototipo JSX) | Ja temos infra pronta, prototipo seria retrabalho | — Pending |
| Usar banco existente (23 migrations) | Schema ja cobre tickets, SLA, KB, audit, CSAT, reports | — Pending |
| Light + Dark mode com toggle | Flexibilidade visual, sidebar navy funciona em ambos | — Pending |
| Supabase Realtime para colaboracao | Ja temos Supabase, evita dependencia externa (Socket.io) | — Pending |
| Portal mesmo estilo do Desk | Consistencia visual, menos CSS custom, UX familiar | — Pending |
| KB completa no v1 | Design ja preve integracao ticket->KB, schema existe | — Pending |

---
*Last updated: 2026-03-09 after initialization*
