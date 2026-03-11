# Roadmap: I9 Desk

## Overview

I9 Desk is a multi-tenant helpdesk system with three interfaces (Desk, Portal, Admin) sharing a common Supabase data layer. The roadmap builds outward from the core agent experience: first the 4-column Desk workspace with ticket CRUD and composer (the product identity), then filters/views/search for efficient ticket management, then the requester Portal, Knowledge Base, Admin/SLA configuration, realtime collaboration, and finally theme polish. Each phase delivers a complete, verifiable capability. The database schema and auth infrastructure already exist -- the work is primarily UI implementation bringing the data layer to life.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Desk Shell & Ticket Core** - 4-column workspace with ticket CRUD, composer, timeline, and file attachments (completed 2026-03-10)
- [x] **Phase 2: Filters, Views & Bulk Actions** - Ticket filtering, saved views, bulk operations, and global search (completed 2026-03-10)
- [x] **Phase 3: Requester Portal** - Requester-facing ticket creation, tracking, replies, and CSAT (completed 2026-03-10)
- [x] **Phase 4: Knowledge Base** - Article CRUD, categories, search, and ticket-to-KB conversion (completed 2026-03-11)
- [x] **Phase 5: Admin, SLA & Notifications** - User management, SLA policies, business hours, templates, and email notifications (completed 2026-03-11)
- [ ] **Phase 6: Realtime Collaboration** - Presence indicators, typing awareness, field locking, and live updates
- [ ] **Phase 7: Theme & Polish** - Light/dark mode toggle with persistent preference

## Phase Details

### Phase 1: Desk Shell & Ticket Core
**Goal**: Agents can navigate a 4-column workspace, create and manage tickets, compose public/internal messages with rich text, view conversation timelines, and attach files
**Depends on**: Nothing (first phase)
**Requirements**: DESK-01, DESK-02, DESK-03, DESK-04, DESK-05, TICK-01, TICK-02, TICK-03, TICK-04, TICK-05, TICK-06, TICK-07, TICK-08, TICK-09, COMP-01, COMP-02, COMP-03, COMP-04, COMP-05, COMP-06, COMP-07, TIME-01, TIME-02, TIME-03, TIME-04, TIME-05, FILE-01, FILE-02, FILE-03
**Success Criteria** (what must be TRUE):
  1. Agent sees a resizable 4-column layout (icon sidebar, views panel, ticket list, ticket detail) and can click a ticket to load its detail without page navigation
  2. Agent can create a ticket with title, description, priority, and category, and it appears in the ticket list with status badge, priority icon, and assignee avatar
  3. Agent can write a public reply or internal comment using a rich text composer with formatting toolbar, To/Cc fields, canned templates, and auto-saved drafts
  4. Ticket detail shows a chronological timeline with author avatars, timestamps, content, attachment cards, and visual distinction between public replies and internal comments
  5. Agent can upload files via drag-and-drop or picker, with images displaying inline, all stored in tenant-scoped Supabase Storage
**Plans:** 4/4 plans complete

Plans:
- [x] 01-01-PLAN.md -- Desk Shell foundation: 4-column layout, sidebar, topbar, views panel, infra fixes
- [x] 01-02-PLAN.md -- Ticket CRUD: server actions, list, detail, sidebar properties, create modal
- [x] 01-03-PLAN.md -- Composer and Timeline: Tiptap editor, tabs, toolbar, templates, draft, timeline
- [x] 01-04-PLAN.md -- File attachments: drag-and-drop, inline images, storage, visual checkpoint

### Phase 2: Filters, Views & Bulk Actions
**Goal**: Agents can efficiently find, filter, and batch-manage tickets through saved views, search, and bulk operations
**Depends on**: Phase 1
**Requirements**: FILT-01, FILT-02, FILT-03, FILT-04, FILT-05, FILT-06, BULK-01, BULK-02, BULK-03, BULK-04, SRCH-01, SRCH-02, SRCH-03
**Success Criteria** (what must be TRUE):
  1. Agent can filter the ticket list by status, priority, assignee, and date range, and search by text in the list header
  2. Views panel shows default views (My Tickets, Past Due, High Priority, Unassigned, All Tickets) with badge counts and active view highlighting
  3. Agent can create and use custom saved views with named filter criteria
  4. Agent can select multiple tickets and batch-change their status, assignee, or priority
  5. Agent can search across tickets and KB articles from the topbar with categorized results and snippets using Portuguese full-text search
**Plans:** 4/4 plans complete

Plans:
- [x] 02-00-PLAN.md -- Wave 0 test scaffolds: stub test files and Supabase mock helper
- [x] 02-01-PLAN.md -- Filter infrastructure: types, migrations, multi-select filter bar, URL-based filter state
- [x] 02-02-PLAN.md -- Global search command palette: Ctrl+K, FTS with snippets, recents, quick actions
- [x] 02-03-PLAN.md -- Saved views CRUD, bulk actions, and wiring all Phase 2 components into the app

### Phase 3: Requester Portal
**Goal**: Requesters can create tickets, track their status, communicate with agents, rate resolutions, and browse KB articles through a simplified portal interface
**Depends on**: Phase 1
**Requirements**: PORT-01, PORT-02, PORT-03, PORT-04, PORT-05, PORT-06, PORT-07, PORT-08
**Success Criteria** (what must be TRUE):
  1. Requester can create a new ticket with title, description, priority, category, and file attachments through a simplified 2-column portal layout
  2. Requester can view a list of their own tickets with status and date, open a ticket detail, and reply to agent messages
  3. Requester sees KB article suggestions when typing a ticket title, reducing unnecessary ticket creation
  4. Requester can browse and search Knowledge Base articles from the portal
  5. Requester can rate a resolved ticket with a CSAT score (1-5)
**Plans:** 4/4 plans complete

Plans:
- [x] 03-00-PLAN.md -- Wave 0 test scaffolds: 8 portal test stubs and Supabase mock helper
- [x] 03-01-PLAN.md -- RLS bug fixes (storage + KB roles), portal layout, home page, ticket list
- [x] 03-02-PLAN.md -- Ticket creation form with KB deflection suggestions and file uploads
- [x] 03-03-PLAN.md -- Ticket detail with timeline, reply composer, CSAT rating, KB browse

### Phase 4: Knowledge Base
**Goal**: Agents can create, edit, and publish KB articles organized by category, including converting ticket conversations into articles
**Depends on**: Phase 1
**Requirements**: KB-01, KB-02, KB-03, KB-04, KB-05
**Success Criteria** (what must be TRUE):
  1. Agent can create a KB article with title, rich text content, and category, and toggle it between published and draft
  2. Agent can create a KB article pre-filled from a ticket conversation via "Add to KB" action
  3. KB articles are organized by categories and searchable via Portuguese full-text search
**Plans:** 3/3 plans complete

Plans:
- [x] 04-01-PLAN.md -- KB foundation: migration (source_ticket_id, agent search RPC), types, validations, server actions
- [x] 04-02-PLAN.md -- Articles list page with sortable table, search, status filter, and read-only article view
- [x] 04-03-PLAN.md -- Tiptap editor page with auto-save, inline title, properties sidebar, publish toggle, new article flow

### Phase 5: Admin, SLA & Notifications
**Goal**: Admins can manage users, departments, categories, SLA policies, business hours, templates, and notification settings, with SLA badges visible on tickets
**Depends on**: Phase 1
**Requirements**: ADMN-01, ADMN-02, ADMN-03, ADMN-04, SLA-01, SLA-02, SLA-03, SLA-04, SETT-01, SETT-02, SETT-03
**Success Criteria** (what must be TRUE):
  1. Admin can list, create, edit, and deactivate users with role assignment (admin, atendente, solicitante), and manage departments and ticket categories
  2. Admin can create SLA policies with response/resolution time targets and configure business hours schedule
  3. Tickets display SLA badges showing time remaining or breach status, with timers that pause outside business hours
  4. Admin can manage canned response templates, configure which events trigger notifications, and edit email template content per event type
  5. Email notifications are sent for key events (new ticket, assigned, replied, resolved)
**Plans:** 7/7 plans complete

Plans:
- [x] 05-00-PLAN.md -- Wave 0 test scaffolds: 9 test stubs and Supabase mock helper
- [x] 05-01-PLAN.md -- Migrations, admin layout/sidebar, dashboard, departments & categories CRUD
- [x] 05-02-PLAN.md -- User management CRUD (list, create via invite/direct, edit, deactivate)
- [x] 05-03-PLAN.md -- SLA policies CRUD, business hours config, SLA calculator utility
- [x] 05-04-PLAN.md -- SLA badges on ticket list and detail sidebar, fix cron for business hours
- [x] 05-05-PLAN.md -- Canned templates CRUD and notification settings toggle matrix
- [x] 05-06-PLAN.md -- Email template editor UI, React Email pipeline, sendNotification, wire into ticket actions

### Phase 6: Realtime Collaboration
**Goal**: Multiple agents can collaborate on the same ticket with presence awareness, typing indicators, field-level locking, and live data updates
**Depends on**: Phase 1
**Requirements**: REAL-01, REAL-02, REAL-03, REAL-04, REAL-05
**Success Criteria** (what must be TRUE):
  1. Agent sees presence indicators showing who else is viewing the same ticket
  2. Agent sees a banner when another agent is editing the draft, with the option to "Take Control" of editing
  3. Fields being edited by another agent display an orange border with their avatar
  4. Ticket list updates in real-time when tickets change status or are assigned by other agents
**Plans**: TBD

Plans:
- [ ] 06-01: TBD

### Phase 7: Theme & Polish
**Goal**: Users can switch between light and dark mode with their preference persisting across sessions
**Depends on**: Phase 1, Phase 3, Phase 5
**Requirements**: THEM-01, THEM-02, THEM-03
**Success Criteria** (what must be TRUE):
  1. Application defaults to light mode with navy sidebar across all interfaces (Desk, Portal, Admin)
  2. User can toggle between light and dark mode, and the preference persists across browser sessions
**Plans**: TBD

Plans:
- [ ] 07-01: TBD

## Progress

**Execution Order:**
Phases execute in numeric order. Phases 2, 3, 4, 5, 6 all depend on Phase 1 but are otherwise independent. Recommended order: 1 > 2 > 3 > 4 > 5 > 6 > 7.

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Desk Shell & Ticket Core | 4/4 | Complete   | 2026-03-10 |
| 2. Filters, Views & Bulk Actions | 4/4 | Complete   | 2026-03-10 |
| 3. Requester Portal | 4/4 | Complete | 2026-03-10 |
| 4. Knowledge Base | 3/3 | Complete | 2026-03-11 |
| 5. Admin, SLA & Notifications | 7/7 | Complete | 2026-03-11 |
| 6. Realtime Collaboration | 0/1 | Not started | - |
| 7. Theme & Polish | 0/1 | Not started | - |
