# Feature Landscape

**Domain:** Helpdesk / Ticketing System (multi-tenant SaaS)
**Researched:** 2026-03-09
**Competitors analyzed:** Zendesk, Freshdesk, Intercom, Capacity
**Existing schema coverage:** tickets, SLA, KB, automations, CSAT, audit logs, FTS, reports

---

## Table Stakes

Features users expect from any helpdesk product. Missing any of these and the product feels broken or amateurish.

| # | Feature | Why Expected | Complexity | Schema Exists | Notes |
|---|---------|--------------|------------|---------------|-------|
| T1 | **Ticket CRUD with status workflow** | Core purpose of a helpdesk. open > in_progress > awaiting_client > resolved > closed | Med | YES | 5 statuses already in schema. Need UI for transitions. |
| T2 | **Priority levels** (low/med/high/urgent) | Triage is fundamental. Every competitor has 4 levels. | Low | YES | Schema has CHECK constraint. Need color-coded badges. |
| T3 | **Agent assignment** | Tickets must have an owner. Unassigned = lost. | Low | YES | `assigned_to` column exists. Need assignment UI + dropdown. |
| T4 | **Public reply + internal notes** | Agents need to communicate with requester AND collaborate privately. Zendesk, Freshdesk, Intercom all separate these. | Med | YES | `ticket_comments.is_internal` exists. Need composer with toggle. |
| T5 | **Ticket list with filters** | Agents handle 50-200 tickets. Must filter by status, priority, assignee, date range. | Med | YES (indexes) | Need filter bar UI. Indexes on status, priority, assigned, created_at. |
| T6 | **Requester portal** | Requesters need to create tickets, track status, and reply. Every competitor has a portal. | Med | YES (RLS) | RLS already scopes requester to own tickets. Need portal pages. |
| T7 | **File attachments** | Screenshots, logs, documents. Support is useless without attachments. | Med | YES | `attachments_bucket` migration exists. `ticket_comments.attachment_paths`. |
| T8 | **Email notifications** | Requesters expect email when ticket is updated. Agents expect email on new/assigned tickets. | Med | Partial | Need notification service. Supabase Edge Functions or Resend/Sendgrid. |
| T9 | **SLA tracking** | Response time and resolution time commitments. Customers and management both expect this. | High | YES | `sla_policies`, `business_hours_config`, ticket SLA fields, breach cron all exist. Need UI. |
| T10 | **Knowledge Base** | Self-service deflects 20-40% of tickets (Zendesk data). Every competitor has KB. | Med | YES | `knowledge_articles` with FTS (Portuguese). Need article CRUD + public search. |
| T11 | **Search** (tickets + KB) | Agents need to find tickets fast. Requesters need to find KB articles. | Med | YES | FTS columns + `global_search_rpc` exist. Need search UI. |
| T12 | **Departments / Categories** | Organize tickets by team and type. Routing depends on this. | Low | YES | Both tables exist with RLS. Need admin CRUD. |
| T13 | **Ticket history / audit trail** | "Who changed what when" is required for accountability. All competitors show timeline. | Med | YES | `ticket_history` table + trigger exist. Need timeline UI. |
| T14 | **Dashboard / basic reporting** | Managers need open ticket count, avg resolution time, agent workload. | Med | YES | `report_functions` migration exists. Need charts UI. |
| T15 | **Role-based access** | Admin, agent, requester must see different things. Security fundamental. | Med | YES | JWT hook, middleware, RLS all working. |
| T16 | **Multi-tenancy** | Each organization sees only its data. Non-negotiable for B2B helpdesk. | High | YES | `tenant_id` + RLS + JWT claims. Already implemented. |

### Table Stakes Verdict

The existing schema covers ALL table stakes at the database level. The primary gap is **UI implementation** -- the schema is ahead of the frontend. This is a strong position: build UI on solid foundations.

---

## Differentiators

Features that set the product apart. Not expected but valued. Prioritize 2-3 for v1.

| # | Feature | Value Proposition | Complexity | Schema Exists | Recommendation |
|---|---------|-------------------|------------|---------------|----------------|
| D1 | **Real-time collaboration** (presence + field locking) | Two agents never unknowingly edit the same ticket. Capacity does this. Zendesk Free/Team does NOT. | High | No (Supabase Realtime) | BUILD -- design spec already defines this. Uses Supabase Presence (no extra infra). Strong differentiator for teams. |
| D2 | **4-column Desk layout** (icon sidebar + views + list + detail) | Agents see everything without page navigation. Capacity-inspired. Faster than Zendesk's page-per-ticket model. | High | No | BUILD -- core design spec feature. Split-pane is the product identity. |
| D3 | **Saved views / custom filters** | "My open tickets", "Unassigned urgent", "Department X overdue". Agents create personal workflows. Zendesk has this at higher tiers. | Med | No | BUILD -- high value, moderate effort. Store as JSONB filter definitions. |
| D4 | **KB article from ticket** ("Add to KB") | Agent resolves issue, clicks "Add to KB" to create article from the conversation. Reduces KB creation friction by 80%. | Low | YES (both tables exist) | BUILD -- low effort, high value. Just pre-populate article form from ticket content. |
| D5 | **KB suggestions in portal** | When requester types ticket title, show matching KB articles. Deflects tickets before creation. Zendesk/Freshdesk do this. | Med | YES (FTS exists) | BUILD -- leverages existing FTS. Debounced search as user types. |
| D6 | **CSAT ratings** | After resolution, requester rates the experience. Managers track satisfaction trends. | Low | YES | BUILD -- schema exists (`csat_ratings`). Simple star/emoji UI after resolution. |
| D7 | **Bulk actions** | Select multiple tickets, change status/assignee/priority in batch. Essential at 100+ tickets/day. | Med | No | BUILD -- design spec already includes bulk-actions-bar component. |
| D8 | **Canned responses / templates** | Agent picks pre-written response for common issues. 3x faster than typing. All competitors have this. | Low | Partial | BUILD -- design spec includes template-picker. Need `response_templates` table or JSONB in system_settings. |
| D9 | **No-code automations** | "When priority=urgent AND unassigned for 15min, assign to lead agent." Zendesk triggers/macros equivalent. | High | YES | DEFER to v2 -- schema exists but UI for condition/action builder is very complex. Ship manual workflows first. |
| D10 | **TV Dashboard** (daily overview) | Wallboard showing team metrics, active tickets, agent status. Great for support centers. | Med | YES (component exists) | ALREADY BUILT -- `tv-dashboard.tsx` exists. Polish only. |
| D11 | **Linked tickets** | "This ticket is related to TICK-123." Helps agents find patterns and root causes. | Low | No | CONSIDER -- design spec mentions it in sidebar. Simple junction table. |
| D12 | **Tags** | Free-form labels for ad-hoc categorization beyond departments/categories. | Low | YES | BUILD -- `tickets.tags text[]` exists. Need tag input UI with autocomplete. |
| D13 | **Due dates** | Explicit deadlines beyond SLA. For tickets with contractual delivery dates. | Low | YES | BUILD -- `tickets.due_at` exists. Need date picker in sidebar. |
| D14 | **Rich text composer** | Bold, italic, code blocks, links in replies. Plain text feels unprofessional. | Med | No | BUILD -- design spec includes toolbar. Use TipTap or similar. |

### Differentiator Priorities for v1

**Must build (core identity):** D1 (realtime collab), D2 (4-column layout), D5 (KB suggestions)
**Should build (low effort, high impact):** D4 (KB from ticket), D6 (CSAT), D7 (bulk actions), D8 (templates), D12 (tags), D13 (due dates), D14 (rich text)
**Defer to v2:** D9 (no-code automations UI)

---

## Anti-Features

Features to deliberately NOT build. Either out of scope, wrong trade-off, or harmful to product focus.

| # | Anti-Feature | Why Avoid | What to Do Instead |
|---|--------------|-----------|-------------------|
| A1 | **Live chat widget** | Adds massive complexity (websocket state, agent availability, queueing, routing). Not helpdesk core -- it is a separate product category. Intercom spent years on this alone. | Stick to async ticketing. If needed later, integrate third-party (Crisp, Tawk.to). |
| A2 | **AI chatbot / auto-responses** | LLM integration requires prompt engineering, hallucination management, billing, and ongoing tuning. High maintenance, low reliability in v1. | KB suggestions (D5) cover 80% of the value. Revisit AI in v2 after KB has content. |
| A3 | **Omnichannel ingestion** (WhatsApp, Instagram, phone) | Each channel is a separate integration with its own API, rate limits, and edge cases. Zendesk charges extra for each. | Email-first. Single channel done well beats 5 channels done poorly. |
| A4 | **Native mobile app** | React Native / Expo adds separate build pipeline, app store management, push notification infra. | Web-first. Responsive design for mobile browser access is sufficient for v1. |
| A5 | **OAuth / SSO** (Google, SAML) | Auth complexity multiplies with each provider. Magic link already provides passwordless flow. | Email/senha + magic link. Add SSO only when enterprise clients demand it. |
| A6 | **Multi-language / i18n** | Doubles all string management. PT-BR only is fine for the target market. | Ship in Portuguese. i18n later when international expansion is planned. |
| A7 | **Time tracking on tickets** | Niche feature for billing-focused helpdesks. Adds UI clutter for most users. | Track SLA times (automated). If manual time tracking needed, integrate Toggl/Clockify. |
| A8 | **Customer satisfaction surveys (beyond CSAT)** | NPS, CES, custom surveys are survey tools, not helpdesk features. Scope creep. | Simple CSAT (1-5 or emoji) post-resolution. For deeper surveys, use Typeform. |
| A9 | **Ticket merge** | Deceptively complex -- merging comment timelines, notifying both requesters, handling attachments. Edge cases multiply. | Support "linked tickets" (D11) instead. Agent can reference related ticket without merging. |
| A10 | **Custom fields on tickets** | Tempting but creates schema management complexity, dynamic form rendering, filter/search integration. | Use tags (T12) + existing category/department/priority for classification. Custom fields in v2 with proper JSON schema approach. |
| A11 | **Approval workflows** | Zendesk just added this in 2025. Complex state machine (pending approval, approved, rejected). | Not core for support helpdesks. If needed for IT service management, it is a separate product. |
| A12 | **Video calls** | Completely different infrastructure (WebRTC/Twilio). Separate product. | Link to Google Meet / Zoom in ticket comments. |

---

## Feature Dependencies

```
T16 (Multi-tenancy) ──> Everything (all queries scoped by tenant)
T15 (Roles) ──> T6 (Portal), T3 (Assignment), T14 (Reports)

T1 (Ticket CRUD) ──> T2 (Priority badges)
T1 (Ticket CRUD) ──> T3 (Assignment)
T1 (Ticket CRUD) ──> T4 (Comments)
T1 (Ticket CRUD) ──> T5 (Filters)
T1 (Ticket CRUD) ──> T7 (Attachments)
T1 (Ticket CRUD) ──> T13 (History)
T1 (Ticket CRUD) ──> D7 (Bulk actions)
T1 (Ticket CRUD) ──> D12 (Tags)
T1 (Ticket CRUD) ──> D13 (Due dates)

T4 (Comments) ──> D14 (Rich text composer)
T4 (Comments) ──> D8 (Templates)
T4 (Comments) ──> T8 (Email notifications)

T10 (Knowledge Base) ──> D4 (KB from ticket)
T10 (Knowledge Base) ──> D5 (KB suggestions in portal)

T9 (SLA) ──> T12 (Departments/Categories -- SLA linked to categories)

T1 (Ticket CRUD) ──> D1 (Realtime -- needs ticket detail first)
D2 (4-column layout) ──> T5 (Filters in list panel)
D2 (4-column layout) ──> T1 (Ticket detail in right panel)

T1 (Ticket CRUD) ──> D6 (CSAT -- post-resolution rating)
T1 (Ticket CRUD) ──> T9 (SLA tracking on tickets)

D3 (Saved views) ──> T5 (Filters -- views are saved filter configs)
```

### Critical Path

```
Multi-tenancy + Auth (DONE)
    |
    v
Ticket CRUD + 4-column layout (T1 + D2)
    |
    v
Comments + History + Attachments (T4, T13, T7)
    |
    v
Filters + Saved Views (T5, D3)
    |
    v
Portal (T6) + KB (T10)
    |
    v
SLA UI (T9) + CSAT (D6) + Reports (T14)
    |
    v
Realtime Collaboration (D1) + Bulk Actions (D7)
```

---

## MVP Recommendation

### Phase 1: Core Desk (must ship first)
1. **T1** -- Ticket CRUD with status workflow
2. **D2** -- 4-column layout (the product identity)
3. **T2** -- Priority badges
4. **T3** -- Agent assignment
5. **T4** -- Public reply + internal notes with **D14** (rich text)
6. **T7** -- File attachments
7. **T13** -- Ticket history timeline
8. **D12** -- Tags UI
9. **D13** -- Due date picker

### Phase 2: Filtering and Portal
1. **T5** -- Filters (status, priority, assignee, date)
2. **D3** -- Saved views
3. **T6** -- Requester portal (create, list, detail, reply)
4. **T11** -- Search (global, tickets + KB)
5. **D7** -- Bulk actions

### Phase 3: Knowledge Base + Self-Service
1. **T10** -- KB article CRUD (create, edit, publish, categorize)
2. **D4** -- "Add to KB" from ticket
3. **D5** -- KB suggestions when requester types title
4. **T12** -- Admin CRUD for departments/categories

### Phase 4: SLA, Notifications, CSAT
1. **T9** -- SLA UI (policy config, badges, breach alerts)
2. **T8** -- Email notifications (new ticket, assigned, replied, resolved)
3. **D6** -- CSAT rating post-resolution
4. **D8** -- Canned response templates

### Phase 5: Collaboration + Polish
1. **D1** -- Real-time collaboration (presence, field locking, "Take Control")
2. **T14** -- Reports dashboard (KPIs, charts)
3. **D11** -- Linked tickets
4. Polish: dark mode toggle, responsive tweaks, performance

### Defer to v2
- **D9** -- No-code automations UI (schema exists, UI is complex)
- **A3** -- Omnichannel (WhatsApp, etc.)
- **A2** -- AI chatbot
- **A10** -- Custom ticket fields

---

## Sources

- [Zendesk Features 2026 - Desk365](https://www.desk365.io/blog/zendesk-features/)
- [Freshdesk Features - Freshworks](https://www.freshworks.com/freshdesk/features/)
- [11 Help Desk Features 2025 - Freshworks](https://www.freshworks.com/helpdesk/software/features/)
- [Intercom Helpdesk Tickets](https://www.intercom.com/suite/helpdesk/tickets)
- [Capacity Helpdesk](https://capacity.com/helpdesk/)
- [Must-Have Helpdesk Features - ProProfs](https://www.proprofsdesk.com/blog/must-have-features-help-desk/)
- [12 Must-Have Features - TeamSupport](https://www.teamsupport.com/12-must-have-features-of-a-good-help-desk-ticketing-system/)
- [Ticketing System Feature List 2025 - Richpanel](https://www.richpanel.com/blog/ticketing-system-feature)
- [Ticketing System Mistakes - HappyFox](https://blog.happyfox.com/ticketing-system-mistakes/)
