# Project Research Summary

**Project:** I9 Desk (Helpdesk Multi-tenant)
**Domain:** Multi-tenant B2B helpdesk / ticketing system with realtime collaboration
**Researched:** 2026-03-09
**Confidence:** HIGH

## Executive Summary

I9 Desk is a multi-tenant helpdesk built on Next.js 14 App Router with Supabase as the backend (auth, database, storage, realtime). The database schema is mature -- all 16 table-stakes features have existing tables, migrations, RLS policies, and indexes. The primary gap is UI implementation. The recommended approach is to build the agent-facing 4-column Desk workspace first (the product's core identity), then layer on the requester Portal, Knowledge Base, SLA UI, and realtime collaboration in subsequent phases. The existing stack (Next.js, Supabase, shadcn/ui, react-resizable-panels) covers 90% of needs; only four libraries need to be added: Tiptap (rich text composer), @tanstack/react-virtual (2000+ ticket virtualization), nuqs (URL-driven filter state), and react-hotkeys-hook (keyboard shortcuts).

The biggest risks are in the realtime collaboration layer and multi-tenancy boundaries. Supabase Realtime channels must be scoped with tenant ID prefixes to prevent cross-tenant presence leaks. JWT claims become stale after role/org changes (up to 1 hour window), which can expose wrong-tenant data through RLS helpers. The SLA engine's cron job does not check business hours before marking breaches, which will produce false breach alerts. All three issues have clear mitigation strategies documented in the pitfalls research.

The project is in a strong position: solid schema, working auth with JWT claims, RLS policies with correct `(SELECT ...)` optimization, and 52 shadcn/ui components already installed. The work ahead is primarily frontend -- building the UI that brings the existing data layer to life.

## Key Findings

### Recommended Stack

The existing stack is well-chosen and should not be changed. Four additions are needed, all with HIGH confidence. See [STACK.md](./STACK.md) for full rationale and installation commands.

**Libraries to add:**
- **Tiptap** (@tiptap/react + extensions): Rich text WYSIWYG for the ticket composer -- agents need bold/italic/links/images, not raw markdown
- **@tanstack/react-virtual**: Virtualized ticket list rendering for 2000+ items -- same ecosystem as the already-installed @tanstack/react-table
- **nuqs**: Type-safe URL search params as React state -- used by Supabase and Vercel, eliminates manual useSearchParams boilerplate for filters/views/selected ticket
- **react-hotkeys-hook**: Keyboard shortcuts for power users (Ctrl+Enter to send, J/K navigation) -- nice-to-have, can defer

**Libraries NOT to add:** No global state manager (Redux/Zustand), no additional WebSocket library (Supabase Realtime covers all needs), no ORM (would bypass RLS), no drag-and-drop (not core for v1).

### Expected Features

The schema covers all 16 table-stakes features at the database level. The gap is UI. See [FEATURES.md](./FEATURES.md) for the complete feature matrix with dependency graph.

**Must have (table stakes -- schema exists, need UI):**
- Ticket CRUD with 5-status workflow (open > in_progress > awaiting_client > resolved > closed)
- Public reply + internal notes with rich text composer
- Agent assignment, priority badges, file attachments
- Ticket list with filters (status, priority, assignee, date)
- Requester portal (create, list, view, reply to tickets)
- SLA tracking with response/resolution deadlines
- Knowledge Base with full-text search (Portuguese)
- Email notifications (new ticket, assigned, replied, resolved)
- Dashboard and basic reporting (report SQL functions exist)
- Ticket history / audit trail (trigger already fires)

**Should have (differentiators for v1):**
- 4-column Desk workspace (the product identity -- Capacity/Zendesk-inspired)
- Realtime collaboration (presence, typing indicators, field locking)
- KB article suggestions when requester types ticket title (leverages existing FTS)
- "Add to KB" from ticket (low effort, high deflection value)
- CSAT ratings post-resolution (schema exists)
- Bulk actions, canned response templates, tags, due dates
- Saved views / custom filters

**Defer to v2+:**
- No-code automation builder (schema exists but condition/action UI is very complex)
- Omnichannel (WhatsApp, Instagram) -- each channel is a separate integration
- AI chatbot -- KB suggestions cover 80% of value without LLM complexity
- Custom ticket fields -- use tags + categories for now

### Architecture Approach

The system has three distinct interfaces (Desk, Portal, Admin) sharing a common data layer of server actions and Supabase queries, each with its own route group layout. The Desk interface uses a 4-column resizable panel layout (icon sidebar 48px + views panel 220px + ticket list 340px + ticket detail flex). All navigational state lives in URL search params via nuqs. Realtime uses a three-layer strategy on a single per-ticket channel: Postgres Changes for authoritative data, Presence for viewer awareness, Broadcast for ephemeral collaboration events. See [ARCHITECTURE.md](./ARCHITECTURE.md) for component boundaries, data flow diagrams, and code patterns.

**Major components:**
1. **DeskLayout + ResizablePanelGroup** -- the 4-column shell that persists across ticket selection (no page reloads)
2. **TicketListPanel** -- virtualized list with URL-driven filters, badges for priority/SLA/unread
3. **TicketDetail** -- conversation timeline + properties sidebar + Tiptap composer
4. **RealtimeProvider** -- React Context managing one Supabase channel per ticket (Presence + Broadcast + Postgres Changes)
5. **PortalLayout** -- simplified 2-column requester interface reusing Desk server actions
6. **AdminLayout** -- standard sidebar + main for SLA config, categories, reports, user management

### Critical Pitfalls

Top 5 pitfalls that must be addressed during implementation. See [PITFALLS.md](./PITFALLS.md) for all 13 pitfalls with detection and prevention strategies.

1. **Cross-tenant Realtime data leak** -- Always add explicit `filter: 'tenant_id=eq.<id>'` on Postgres Changes subscriptions AND prefix channel names with `tenant:<id>:`. Do not rely on RLS alone for Realtime.
2. **Stale JWT after role/org change** -- JWT claims (org_id, role) are frozen until token refresh (up to 1 hour). Force re-auth or session invalidation when admin changes a user's role or organization.
3. **SLA timer drift** -- The pg_cron `check_sla_breaches()` function does NOT check business hours before marking breaches. Fix the cron function to verify current time is within business hours. Add timezone-aware integration tests.
4. **category_id NOT NULL blocking new tenants** -- New tenants with zero categories cannot create tickets. Apply the nullable migration or seed default categories on org creation.
5. **Optimistic UI flicker with Realtime** -- Implement a 2-3 second cooldown window after local mutations to ignore Realtime events for the same field. Use `updated_at` comparison to resolve conflicts.

## Implications for Roadmap

Based on combined research, the following phase structure respects dependency chains, groups architecturally related features, and addresses pitfalls at the right time.

### Phase 1: Desk Shell + Ticket Core
**Rationale:** Everything depends on the 4-column layout existing. The shell must be stable before ticket data flows through it. This phase establishes the product identity.
**Delivers:** Navigable 4-column workspace with ticket CRUD, status workflow, priority, assignment, and the conversation timeline.
**Addresses:** T1 (Ticket CRUD), D2 (4-column layout), T2 (priority), T3 (assignment), T4 (comments with rich text), T7 (attachments), T13 (history timeline), D12 (tags), D13 (due dates), D14 (rich text composer)
**Installs:** Tiptap, @tanstack/react-virtual, nuqs
**Avoids:** Pitfall 9 (batch sidebar field updates into single server action), Pitfall 5 (verify category_id nullable migration), Pitfall 12 (read org_id from JWT instead of DB query in getTenantId)

### Phase 2: Filters, Views, and Bulk Actions
**Rationale:** With tickets flowing, agents need to find and manage them efficiently. Filters and views are the primary navigation mechanism in the 4-column layout.
**Delivers:** Filter bar (status, priority, assignee, date), saved views panel, bulk actions (multi-select + batch status/assignment change), global search.
**Addresses:** T5 (filters), D3 (saved views), D7 (bulk actions), T11 (search)
**Uses:** nuqs for all filter state in URL, @tanstack/react-virtual for large filtered results
**Avoids:** Pitfall 7 (add explicit tenant_id WHERE clause in queries alongside RLS; use cursor pagination for 2000+ results)

### Phase 3: Requester Portal
**Rationale:** Once the agent workflow is complete, the requester side can reuse the same server actions and Supabase queries. Portal is a simpler 2-column UI that shares the data layer.
**Delivers:** Requester ticket creation, ticket list (own tickets only via RLS), ticket detail with public comments, KB article suggestions during ticket creation.
**Addresses:** T6 (portal), D5 (KB suggestions on ticket creation)
**Avoids:** Pitfall 5 (category_id nullable -- portal form must handle missing categories), Pitfall 10 (verify internal comments are hidden via RLS in portal views)

### Phase 4: Knowledge Base
**Rationale:** KB is architecturally independent from the Desk ticket flow and can be built once Portal exists (Portal consumes KB articles). FTS infrastructure already exists.
**Delivers:** Article CRUD for agents, publish/draft toggle, category browsing, "Add to KB" from ticket, portal-facing KB search and reading.
**Addresses:** T10 (KB CRUD), D4 (KB from ticket), D5 (KB suggestions), T12 (department/category admin)
**Avoids:** No critical pitfalls specific to KB. Standard CRUD patterns apply.

### Phase 5: SLA, Notifications, and CSAT
**Rationale:** SLA and notifications are cross-cutting concerns that touch existing ticket data. They should be layered on after core ticket flow is stable. The SLA engine has known timer drift issues that need careful implementation.
**Delivers:** SLA policy configuration UI, SLA badges on ticket list/detail, breach alerts, email notifications (Resend), CSAT rating widget post-resolution, canned response templates.
**Addresses:** T9 (SLA UI), T8 (email notifications), D6 (CSAT), D8 (canned responses)
**Avoids:** Pitfall 4 (fix cron to check business hours; add timezone integration tests), Pitfall 2 (notifications trigger on ticket events -- ensure JWT is fresh)

### Phase 6: Realtime Collaboration
**Rationale:** Realtime is the highest-complexity differentiator and depends on a stable ticket detail view (Phase 1) to attach collaboration UI. Building it last among core features means the foundation is solid and agent workflows are proven before adding the collaboration layer.
**Delivers:** Presence indicators (who is viewing a ticket), typing indicators, field-level locking with "Take Control", live comment/status updates across agents.
**Addresses:** D1 (realtime collaboration)
**Avoids:** Pitfall 1 (tenant-scoped channels), Pitfall 3 (tenant-prefixed Presence), Pitfall 6 (optimistic update cooldown), Pitfall 8 (DB-level lock for Take Control, not Presence), Pitfall 10 (internal comment filtering in Realtime), Pitfall 11 (connection multiplexing)

### Phase 7: Reports, Admin Polish, and Hardening
**Rationale:** Reports and admin features are management-facing, not agent-workflow-critical. Build after the core product is functional. This phase also addresses remaining pitfalls and performance hardening.
**Delivers:** Reports dashboard (KPIs, charts via Recharts), admin audit log, linked tickets, DELETE RLS policies, performance optimization.
**Addresses:** T14 (reports), D11 (linked tickets), admin polish
**Avoids:** Pitfall 13 (add DELETE RLS policies), Pitfall 7 (final RLS audit with EXPLAIN ANALYZE)

### Phase Ordering Rationale

- Phases 1-2 are strictly sequential: the 4-column shell must exist before filters can populate it, and ticket CRUD must work before anything else.
- Phase 3 (Portal) depends on Phase 1 (shares server actions) but NOT on Phase 2. It can overlap with Phase 2 if resources allow.
- Phase 4 (KB) is the most independent. It can start as early as after Phase 1, but logically fits after Portal since the Portal consumes KB articles.
- Phase 5 (SLA/Notifications) is cross-cutting and benefits from stable ticket flows. The SLA cron fix should happen early in this phase.
- Phase 6 (Realtime) is deliberately last among core features because it touches every component and has the highest pitfall density (6 of 13 pitfalls are realtime-related).
- Phase 7 (Reports/Polish) is a natural final phase for non-critical features and hardening.

### Research Flags

**Phases likely needing deeper research during planning:**
- **Phase 5 (SLA):** The SLA timer drift issue (Pitfall 4) requires careful analysis of the existing `sla_engine.sql` and `sla_breach_cron.sql`. The business hours calculation in TypeScript (`src/lib/sla/business-hours.ts`) needs timezone edge-case testing. Research the interaction between pg_cron UTC execution and local timezone business hours.
- **Phase 6 (Realtime):** Supabase Realtime Authorization (channel-level RLS) is a newer feature. Research the exact API for Realtime Authorization to verify it works with the existing JWT hook. Test the interaction between `is_internal` RLS clause and Realtime Postgres Changes for comment privacy.

**Phases with standard patterns (skip deep research):**
- **Phase 1 (Desk Shell + Tickets):** Well-documented patterns. Tiptap, nuqs, and react-resizable-panels all have extensive docs and examples.
- **Phase 3 (Portal):** Standard CRUD with RLS scoping. Reuses Desk server actions. No novel patterns.
- **Phase 4 (KB):** Standard article CRUD with existing FTS. No novel patterns.
- **Phase 7 (Reports):** Recharts + existing SQL report functions. Standard dashboard pattern.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All versions verified on npm. Libraries are actively maintained and widely adopted. Only 4 additions needed. |
| Features | HIGH | Feature matrix derived from 8 competitor analyses (Zendesk, Freshdesk, Intercom, Capacity, etc.). All table-stakes features have existing schema. |
| Architecture | HIGH | 4-column pattern validated against Zendesk Agent Workspace and Capacity. All patterns verified with official docs. |
| Pitfalls | HIGH | 5 critical pitfalls verified against project source code (migrations, RLS policies, getTenantId). Realtime pitfalls confirmed by Supabase docs. |

**Overall confidence:** HIGH

### Gaps to Address

- **Realtime Authorization (channel-level RLS):** Newer Supabase feature. The exact configuration for restricting channel access by tenant has not been tested in this project. Validate during Phase 6 planning.
- **Email notification delivery:** Resend is installed but no notification service exists yet. The trigger/event model for when to send emails needs design during Phase 5 planning.
- **Tenant onboarding flow:** No documented process for creating a new organization with seed data (default categories, SLA policies, business hours). This is a prerequisite for Phase 3 (Portal).
- **getTenantId performance:** The current helper queries DB on every call instead of reading the JWT claim. Fix early in Phase 1 as it affects all server actions.
- **Supabase Realtime connection limits:** Pro tier allows 500 concurrent connections. Monitor during Phase 6. May need connection pooling strategy for larger deployments.

## Sources

### Primary (HIGH confidence)
- [Supabase Realtime Docs](https://supabase.com/docs/guides/realtime) -- Presence, Broadcast, Postgres Changes APIs
- [Supabase RLS Performance Best Practices](https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv) -- `(SELECT ...)` wrapper pattern
- [Tiptap Official Docs](https://tiptap.dev/docs/editor/getting-started/install/react) -- v3 React installation and extensions
- [@tanstack/react-virtual](https://tanstack.com/virtual/latest) -- headless virtualization API
- [nuqs](https://nuqs.dev/) -- URL state management for Next.js App Router
- [Zendesk Agent Workspace](https://support.zendesk.com/hc/en-us/articles/4408821259930-About-the-Zendesk-Agent-Workspace) -- layout architecture reference
- Project source code: migrations, RLS policies, middleware, getTenantId, SLA engine

### Secondary (MEDIUM confidence)
- [Freshdesk Features](https://www.freshworks.com/freshdesk/features/) -- competitor feature matrix
- [Capacity Helpdesk](https://capacity.com/helpdesk/) -- 4-column layout inspiration
- [MakerKit: Supabase RLS Best Practices](https://makerkit.dev/blog/tutorials/supabase-rls-best-practices) -- multi-tenant RLS patterns

### Tertiary (LOW confidence)
- [Next.js App Router Pitfalls 2026](https://imidef.com/en/2026-02-11-app-router-pitfalls) -- server action serialization behavior (needs validation against Next.js 14 specifically)

---
*Research completed: 2026-03-09*
*Ready for roadmap: yes*
