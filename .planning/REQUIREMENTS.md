# Requirements: I9 Desk

**Defined:** 2026-03-09
**Core Value:** Atendentes conseguem visualizar, responder e colaborar em tickets de suporte de forma eficiente atraves de uma interface fluida com layout multi-painel.

## v1 Requirements

### Desk Layout

- [x] **DESK-01**: Agent sees a 4-column layout: icon sidebar, views panel, ticket list, and ticket detail
- [x] **DESK-02**: Agent can resize panels (views, ticket list) via drag handles
- [x] **DESK-03**: Agent can click a ticket in the list to load its detail in the main area without page navigation
- [x] **DESK-04**: Topbar shows logo, global search, create button, and user avatar
- [x] **DESK-05**: Icon sidebar highlights the active section with a left blue indicator

### Ticket CRUD

- [x] **TICK-01**: Agent can create a new ticket with title, description, priority, and category
- [x] **TICK-02**: Agent can change ticket status (open, in_progress, awaiting_client, resolved, closed)
- [x] **TICK-03**: Agent can assign a ticket to themselves or another agent
- [x] **TICK-04**: Agent can set ticket priority (low, medium, high, urgent) with colored indicators
- [x] **TICK-05**: Agent can set ticket category and department
- [x] **TICK-06**: Agent can set a due date via date picker in the sidebar
- [x] **TICK-07**: Agent can add and remove tags with autocomplete
- [x] **TICK-08**: Agent can link related tickets in the sidebar section
- [x] **TICK-09**: Ticket list shows title, ID, status badge, priority icon, assignee avatars, and date

### Composer

- [x] **COMP-01**: Agent can write a public reply to the requester
- [x] **COMP-02**: Agent can write a private/internal comment visible only to agents
- [x] **COMP-03**: Composer has rich text toolbar (bold, italic, underline, image, attachment, code)
- [x] **COMP-04**: Agent can add To and Cc recipients with avatar display
- [x] **COMP-05**: Agent can insert canned response templates into the composer
- [x] **COMP-06**: Draft is auto-saved and restored on return
- [x] **COMP-07**: Composer shows "Draft Saved" indicator

### Timeline

- [x] **TIME-01**: Ticket detail shows chronological timeline of comments and status changes
- [x] **TIME-02**: Each timeline entry shows author avatar, name, date, and content
- [x] **TIME-03**: Attachments display as cards with filename, icon, and download link
- [x] **TIME-04**: Timeline entries can be collapsed/expanded
- [x] **TIME-05**: Internal comments are visually distinct from public replies

### File Attachments

- [x] **FILE-01**: Agent can upload files via drag-and-drop or file picker in the composer
- [x] **FILE-02**: Agent can upload images that display inline in the composer
- [x] **FILE-03**: Uploaded files are stored in Supabase Storage scoped by tenant

### Filters & Views

- [x] **FILT-01**: Agent can filter ticket list by status, priority, assignee, and date range
- [x] **FILT-02**: Agent can search tickets by text in the ticket list header
- [x] **FILT-03**: Default views exist: My Tickets, Past Due, High Priority, Unassigned, All Tickets
- [x] **FILT-04**: Agent can create custom saved views with name and filter criteria
- [x] **FILT-05**: Views show badge counts for number of matching tickets
- [x] **FILT-06**: Active view is highlighted in the views panel

### Bulk Actions

- [x] **BULK-01**: Agent can select multiple tickets via checkboxes
- [x] **BULK-02**: Agent can change status of selected tickets in batch
- [x] **BULK-03**: Agent can reassign selected tickets in batch
- [x] **BULK-04**: Agent can change priority of selected tickets in batch

### Global Search

- [x] **SRCH-01**: Agent can search across tickets and KB articles from the topbar
- [x] **SRCH-02**: Search results show categorized results (tickets, articles) with snippets
- [x] **SRCH-03**: Search uses full-text search with Portuguese language support

### Realtime Collaboration

- [ ] **REAL-01**: Agent sees who else is viewing the same ticket (presence indicators)
- [ ] **REAL-02**: Agent sees a banner when another agent is editing the draft ("X is editing")
- [ ] **REAL-03**: Agent can click "Take Control" to take over editing from another agent
- [ ] **REAL-04**: Fields being edited by another agent show orange border + their avatar
- [ ] **REAL-05**: Ticket list updates in real-time when tickets change status or are assigned

### Portal (Requester)

- [ ] **PORT-01**: Requester can create a new ticket with title, description, priority, and category
- [ ] **PORT-02**: Requester can view list of their tickets with status and date
- [ ] **PORT-03**: Requester can view ticket detail and reply to agent messages
- [ ] **PORT-04**: Requester can upload file attachments when creating or replying
- [ ] **PORT-05**: Portal layout follows same visual style as Desk but simplified (2-column)
- [ ] **PORT-06**: Requester sees KB article suggestions when typing ticket title (deflection)
- [ ] **PORT-07**: Requester can browse and search Knowledge Base articles
- [ ] **PORT-08**: Requester can rate resolved ticket with CSAT score (1-5)

### Knowledge Base

- [ ] **KB-01**: Agent can create KB articles with title, content (rich text), and category
- [ ] **KB-02**: Agent can edit and publish/unpublish articles
- [ ] **KB-03**: Agent can create a KB article pre-filled from a ticket conversation ("Add to KB")
- [ ] **KB-04**: KB articles are searchable via full-text search (Portuguese)
- [ ] **KB-05**: KB articles are organized by categories

### Admin — Users & Structure

- [ ] **ADMN-01**: Admin can list, create, edit, and deactivate user accounts
- [ ] **ADMN-02**: Admin can assign roles (admin, atendente, solicitante) to users
- [ ] **ADMN-03**: Admin can create and manage departments
- [ ] **ADMN-04**: Admin can create and manage ticket categories

### Admin — SLA

- [ ] **SLA-01**: Admin can create SLA policies with response and resolution time targets
- [ ] **SLA-02**: Admin can configure business hours schedule
- [ ] **SLA-03**: SLA badges display on tickets showing time remaining or breach status
- [ ] **SLA-04**: SLA timer respects business hours (pauses outside working hours)

### Admin — Settings

- [ ] **SETT-01**: Admin can manage canned response templates
- [ ] **SETT-02**: Admin can configure notification preferences (which events trigger emails)
- [ ] **SETT-03**: Email notifications are sent for key events (new ticket, assigned, replied, resolved)

### Theme

- [ ] **THEM-01**: Application defaults to light mode with navy sidebar
- [ ] **THEM-02**: User can toggle between light and dark mode
- [ ] **THEM-03**: Theme preference persists across sessions

## v2 Requirements

### Automations

- **AUTO-01**: Admin can create no-code automation rules (trigger + condition + action)
- **AUTO-02**: Automations execute automatically on ticket events

### Reports

- **REPT-01**: Admin can view dashboard with KPIs (open tickets, avg resolution, agent workload)
- **REPT-02**: Admin can view volume charts over time
- **REPT-03**: Admin can view agent ranking table
- **REPT-04**: Admin can export reports as CSV

### Advanced

- **ADV-01**: Ticket merge (combine duplicate tickets)
- **ADV-02**: Custom ticket fields (dynamic form builder)
- **ADV-03**: OAuth/SSO login (Google, SAML)
- **ADV-04**: AI-powered chatbot for auto-responses

## Out of Scope

| Feature | Reason |
|---------|--------|
| Live chat widget | Separate product category, massive complexity (WebSocket state, queuing, routing) |
| Video calls | Completely different infrastructure (WebRTC). Link to Zoom/Meet instead. |
| Omnichannel (WhatsApp, Instagram) | Each channel is a separate integration with own API. Email-first. |
| Native mobile app | Web-first. Responsive design sufficient for v1. |
| Multi-language / i18n | PT-BR only for target market. i18n later. |
| Time tracking on tickets | Niche feature. SLA times are automated. Integrate Toggl if needed. |
| No-code automations UI | Schema exists but condition/action builder UI is very complex. v2. |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| DESK-01 | Phase 1 | Complete |
| DESK-02 | Phase 1 | Complete |
| DESK-03 | Phase 1 | Complete |
| DESK-04 | Phase 1 | Complete |
| DESK-05 | Phase 1 | Complete |
| TICK-01 | Phase 1 | Complete |
| TICK-02 | Phase 1 | Complete |
| TICK-03 | Phase 1 | Complete |
| TICK-04 | Phase 1 | Complete |
| TICK-05 | Phase 1 | Complete |
| TICK-06 | Phase 1 | Complete |
| TICK-07 | Phase 1 | Complete |
| TICK-08 | Phase 1 | Complete |
| TICK-09 | Phase 1 | Complete |
| COMP-01 | Phase 1 | Complete |
| COMP-02 | Phase 1 | Complete |
| COMP-03 | Phase 1 | Complete |
| COMP-04 | Phase 1 | Complete |
| COMP-05 | Phase 1 | Complete |
| COMP-06 | Phase 1 | Complete |
| COMP-07 | Phase 1 | Complete |
| TIME-01 | Phase 1 | Complete |
| TIME-02 | Phase 1 | Complete |
| TIME-03 | Phase 1 | Complete |
| TIME-04 | Phase 1 | Complete |
| TIME-05 | Phase 1 | Complete |
| FILE-01 | Phase 1 | Complete |
| FILE-02 | Phase 1 | Complete |
| FILE-03 | Phase 1 | Complete |
| FILT-01 | Phase 2 | Complete |
| FILT-02 | Phase 2 | Complete |
| FILT-03 | Phase 2 | Complete |
| FILT-04 | Phase 2 | Complete |
| FILT-05 | Phase 2 | Complete |
| FILT-06 | Phase 2 | Complete |
| BULK-01 | Phase 2 | Complete |
| BULK-02 | Phase 2 | Complete |
| BULK-03 | Phase 2 | Complete |
| BULK-04 | Phase 2 | Complete |
| SRCH-01 | Phase 2 | Complete |
| SRCH-02 | Phase 2 | Complete |
| SRCH-03 | Phase 2 | Complete |
| PORT-01 | Phase 3 | Pending |
| PORT-02 | Phase 3 | Pending |
| PORT-03 | Phase 3 | Pending |
| PORT-04 | Phase 3 | Pending |
| PORT-05 | Phase 3 | Pending |
| PORT-06 | Phase 3 | Pending |
| PORT-07 | Phase 3 | Pending |
| PORT-08 | Phase 3 | Pending |
| KB-01 | Phase 4 | Pending |
| KB-02 | Phase 4 | Pending |
| KB-03 | Phase 4 | Pending |
| KB-04 | Phase 4 | Pending |
| KB-05 | Phase 4 | Pending |
| SLA-01 | Phase 5 | Pending |
| SLA-02 | Phase 5 | Pending |
| SLA-03 | Phase 5 | Pending |
| SLA-04 | Phase 5 | Pending |
| SETT-01 | Phase 5 | Pending |
| SETT-02 | Phase 5 | Pending |
| SETT-03 | Phase 5 | Pending |
| ADMN-01 | Phase 5 | Pending |
| ADMN-02 | Phase 5 | Pending |
| ADMN-03 | Phase 5 | Pending |
| ADMN-04 | Phase 5 | Pending |
| REAL-01 | Phase 6 | Pending |
| REAL-02 | Phase 6 | Pending |
| REAL-03 | Phase 6 | Pending |
| REAL-04 | Phase 6 | Pending |
| REAL-05 | Phase 6 | Pending |
| THEM-01 | Phase 7 | Pending |
| THEM-02 | Phase 7 | Pending |
| THEM-03 | Phase 7 | Pending |

**Coverage:**
- v1 requirements: 68 total
- Mapped to phases: 68
- Unmapped: 0

---
*Requirements defined: 2026-03-09*
*Last updated: 2026-03-09 after initial definition*
