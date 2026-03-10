# Architecture Patterns

**Domain:** Multi-tenant helpdesk / ticketing system
**Researched:** 2026-03-09
**Overall confidence:** HIGH

## Recommended Architecture

The system follows a **4-column agent workspace** pattern inspired by Zendesk Agent Workspace and Capacity, adapted for Next.js 14 App Router with Supabase Realtime. Three distinct interfaces (Desk, Portal, Admin) share a common data layer but have independent layout structures.

### High-Level System Diagram

```
+---------------------------------------------------------------+
|  Root Layout (fonts, Toaster, ThemeProvider)                   |
+---------------------------------------------------------------+
|                                                                |
|  +------------------+  +------------------+  +---------------+ |
|  | (desk) Layout    |  | (portal) Layout  |  | (admin) Layout| |
|  |                  |  |                  |  |               | |
|  | 4-Column Desk    |  | 2-Column Portal  |  | Sidebar+Main | |
|  | Workspace        |  | (simplified)     |  | Dashboard     | |
|  +------------------+  +------------------+  +---------------+ |
|                                                                |
|  +------- Shared Layer ----------------------------------------|
|  | Server Actions (next-safe-action)                           |
|  | Supabase Client (server/client)                             |
|  | Realtime Manager (channels, presence, postgres changes)     |
|  | URL State (nuqs for filters/views/selected ticket)          |
|  +-------------------------------------------------------------+
|                                                                |
|  +------- Database Layer (Supabase) ---------------------------|
|  | RLS (requesting_org_id, requesting_user_role, is_i9_member) |
|  | Postgres: tickets, comments, history, SLA, KB, CSAT, audit  |
|  | Storage: attachments bucket                                  |
|  | Realtime: broadcast + presence channels                      |
|  +-------------------------------------------------------------+
```

### The 4-Column Desk Workspace

This is the core of the agent experience. The layout is a horizontal 4-panel split using `react-resizable-panels` (already installed via shadcn's Resizable component at `src/components/ui/resizable.tsx`).

```
+------+----------+--------------+------------------+
| Col1 |  Col2    |    Col3      |      Col4        |
| Icon |  Views   |  Ticket List |  Ticket Detail   |
| Bar  |  Panel   |  Panel       |  + Properties    |
|      |          |              |                  |
| 48px | 220px    | 340px        |  flex-1 (rest)   |
| fixed| resize   | resize       |  resize          |
+------+----------+--------------+------------------+
```

**Column 1 - Icon Sidebar (fixed 48px):**
- Navigation icons: Tickets, Knowledge, Dashboard
- User avatar at bottom with menu
- No text labels, only icons with tooltips
- Server Component (static, no state)

**Column 2 - Views Panel (resizable, default 220px):**
- "Views" header with search
- Default views: All Tickets, My Tickets, Unassigned, Open, Urgent
- Custom saved views (future)
- Active view highlighted
- Client Component, state driven by URL params (`?view=unassigned`)

**Column 3 - Ticket List Panel (resizable, default 340px):**
- Search bar at top
- Filter chips (status, priority, assignee)
- Scrollable ticket list with badges (priority color, SLA timer, unread dot)
- Selected ticket highlighted
- Client Component, state driven by URL params (`?ticket=uuid`)
- Must support 2000+ tickets -- use virtualization (`@tanstack/react-virtual`)

**Column 4 - Ticket Detail (flex, fills remaining space):**
- Subdivided into two areas:
  - **Left: Conversation** (timeline of comments, history events, attachments)
  - **Right: Properties sidebar** (status, priority, assignee, department, category, tags, SLA info, due date)
- Composer at bottom with reply/internal note toggle
- Collapsible sections: Tasks, Linked Tickets, History
- Client Component with server action mutations

### Component Boundaries

| Component | Responsibility | Communicates With |
|-----------|---------------|-------------------|
| `DeskLayout` | Wraps 4-column ResizablePanelGroup, provides RealtimeProvider | All desk children |
| `IconSidebar` | Navigation between desk sections | Router (links only) |
| `ViewsPanel` | Lists saved/default views, sets active view filter | URL state (nuqs) -- TicketListPanel reads URL |
| `TicketListPanel` | Fetches + displays tickets for active view, handles selection | URL state (nuqs), Server Actions for data |
| `TicketDetail` | Displays selected ticket conversation + properties | Server Actions, Realtime channel |
| `TicketComposer` | Rich text editor for replies/notes | Server Actions (addComment), Realtime (typing broadcast) |
| `PropertiesPanel` | Status, priority, assignee, tags, SLA, due date | Server Actions (updateTicket), Realtime (field locks) |
| `CollaborationBanner` | Shows who else is viewing/editing this ticket | Realtime Presence |
| `RealtimeProvider` | Manages Supabase channel lifecycle per ticket | Supabase Realtime SDK |
| `PortalLayout` | Simplified 2-column layout for requesters | Shares server actions with Desk |
| `AdminLayout` | Standard sidebar + main content for management | Shares server actions with Desk |

### Data Flow

```
User Action (click, type, submit)
    |
    v
Client Component (React state / optimistic update)
    |
    v
Server Action (next-safe-action with Zod validation)
    |
    v
Supabase Query (with RLS via JWT claims: organization_id + user_role)
    |
    v
Database (INSERT/UPDATE/SELECT)
    |
    v (automatic via Postgres Changes listener)
Supabase Realtime Channel
    |
    v
All subscribed clients (update local state / revalidate)
```

**Detailed flows for key operations:**

#### Flow 1: Agent selects a ticket
```
1. Agent clicks ticket in TicketListPanel
2. URL updates: ?ticket=<uuid> (via nuqs, no page reload)
3. TicketDetail reads URL param, fetches ticket data (server component or initial RSC fetch)
4. Agent joins Realtime channel: ticket:<tenantId>:<ticketId>
5. Presence sync: agent's avatar appears in CollaborationBanner
6. Postgres Changes subscription: listens for ticket_comments inserts on this ticket
```

#### Flow 2: Agent posts a reply
```
1. Agent writes in TicketComposer, clicks Send
2. Optimistic update: comment appears immediately in timeline with "sending" indicator
3. Server Action: addComment(ticketId, content, isInternal)
4. DB insert: ticket_comments row (trigger also creates ticket_history row)
5. Postgres Changes fires: all subscribed clients see new comment
6. If other agent is viewing same ticket: comment appears in their timeline
7. If requester is in portal: they see the public reply (not internal notes -- RLS enforced)
```

#### Flow 3: Realtime collaboration (typing indicator + field lock)
```
1. Agent A starts typing in composer
2. Broadcast event: { type: 'typing', user: agentA, field: 'composer' }
3. Agent B sees "Agent A is typing..." indicator below composer
4. Agent A clicks on priority dropdown
5. Broadcast event: { type: 'field_focus', user: agentA, field: 'priority' }
6. Agent B sees orange border on priority field + Agent A's avatar
7. Agent A changes priority and saves
8. Server Action updates DB, Postgres Changes fires
9. Agent B's field lock clears, new priority value appears
```

## Patterns to Follow

### Pattern 1: URL-Driven State with nuqs

Use `nuqs` for all navigational/filter state. This makes views shareable, supports browser back/forward, and eliminates prop drilling.

**What:** Store active view, selected ticket, filter criteria, and sort order in URL search params.
**When:** Any state that represents "where the user is looking" (not ephemeral UI state like hover or dropdown open).
**Why:** nuqs is 6kB, type-safe, used by Supabase and Vercel themselves, and compatible with Next.js 14 App Router. It avoids the painful "manually sync local state with URL" approach.

```typescript
// In TicketListPanel
import { useQueryState, parseAsString } from 'nuqs'

const [view, setView] = useQueryState('view', parseAsString.withDefault('all'))
const [ticketId, setTicketId] = useQueryState('ticket', parseAsString)
const [sort, setSort] = useQueryState('sort', parseAsString.withDefault('created_desc'))
const [status, setStatus] = useQueryState('status', parseAsString)
const [priority, setPriority] = useQueryState('priority', parseAsString)
const [search, setSearch] = useQueryState('q', parseAsString.withOptions({
  throttleMs: 300
}))
```

### Pattern 2: Supabase Realtime Three-Layer Strategy

Use all three Supabase Realtime features for different concerns on a single per-ticket channel:

| Feature | Use For | Behavior |
|---------|---------|----------|
| **Postgres Changes** | New comments, ticket field updates, status changes | Authoritative -- drives data refresh |
| **Presence** | Who is viewing this ticket, online agents | Ephemeral -- lost on disconnect |
| **Broadcast** | Typing indicators, field focus/lock, cursor position | Ephemeral -- fire-and-forget |

**Why this split:** Postgres Changes comes from DB, so it is the source of truth for data. Presence and Broadcast are ephemeral (lost on disconnect), so they drive collaboration UI only. Combining Presence + Broadcast on the same per-ticket channel reduces WebSocket connection overhead.

```typescript
// RealtimeProvider pattern -- one channel per ticket
const channel = supabase.channel(`ticket:${tenantId}:${ticketId}`)

// Presence: who is here
channel.on('presence', { event: 'sync' }, () => {
  const state = channel.presenceState()
  setCollaborators(Object.values(state).flat())
})

// Broadcast: ephemeral collaboration events
channel.on('broadcast', { event: 'typing' }, ({ payload }) => {
  setTypingUsers(prev => [...prev, payload.user])
  // Auto-clear after 3s of no typing events
})

channel.on('broadcast', { event: 'field_focus' }, ({ payload }) => {
  setLockedFields(prev => ({ ...prev, [payload.field]: payload.user }))
})

// Track this user's presence
channel.subscribe(async (status) => {
  if (status === 'SUBSCRIBED') {
    await channel.track({
      user_id: currentUser.id,
      name: currentUser.name,
      avatar: currentUser.avatar,
      online_at: new Date().toISOString(),
    })
  }
})
```

**For the ticket list (global updates):** A separate tenant-scoped channel listens for Postgres Changes on the `tickets` table to update badge counts, new ticket indicators, and list reordering.

```typescript
// Tenant-level channel for list updates
const listChannel = supabase.channel(`tenant:${tenantId}:tickets`)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'tickets',
    filter: `tenant_id=eq.${tenantId}`
  }, (payload) => {
    // Update ticket in list, or add new ticket
    handleTicketChange(payload)
  })
  .subscribe()
```

### Pattern 3: Server Actions with next-safe-action (existing pattern)

Already established in the codebase via `src/actions/tickets.ts`. Continue this pattern for all new features.

**What:** All mutations go through type-safe server actions with Zod validation.
**When:** Every create, update, delete operation.
**Why:** Centralizes authorization logic, avoids duplicating tenant_id checks, enables optimistic updates.

```typescript
// Example: updating ticket status
export const updateTicketStatus = authAction
  .schema(z.object({
    ticketId: z.string().uuid(),
    status: z.enum(['open', 'in_progress', 'awaiting_client', 'resolved', 'closed']),
  }))
  .action(async ({ parsedInput, ctx }) => {
    const { ticketId, status } = parsedInput
    // RLS handles tenant scoping automatically via JWT
    const { error } = await ctx.supabase
      .from('tickets')
      .update({ status })
      .eq('id', ticketId)
    // ticket_history trigger logs the change automatically
    if (error) throw error
    revalidatePath(`/desk/tickets`)
    return { success: true }
  })
```

### Pattern 4: Optimistic Updates with Realtime Confirmation

**What:** When agent posts a comment, show it instantly with a "sending" state. Postgres Changes subscription confirms when persisted.
**When:** Comments, status changes, assignment changes -- any frequent mutation.
**Why:** Agents expect instant feedback. Waiting 200-500ms for DB round-trip feels sluggish in a rapid workflow.

### Pattern 5: Virtualized Lists with @tanstack/react-virtual

**What:** Render only visible ticket rows in the list panel.
**When:** Ticket list exceeds ~50 items (project requirement: support 2000+).
**Why:** DOM nodes for 2000 tickets would destroy scroll performance and memory.

```typescript
const virtualizer = useVirtualizer({
  count: filteredTickets.length,
  getScrollElement: () => scrollRef.current,
  estimateSize: () => 72, // ticket row height in px
  overscan: 5,
})
```

### Pattern 6: Tiptap Composer with Supabase Storage

**What:** Rich text editor that uploads images to Supabase Storage on paste/drop.
**When:** Ticket composer, KB article editor.

```typescript
const handleImageUpload = async (file: File) => {
  const path = `${tenantId}/tickets/${ticketId}/${crypto.randomUUID()}-${file.name}`
  const { data, error } = await supabase.storage
    .from('attachments')
    .upload(path, file)
  if (error) throw error
  const { data: { publicUrl } } = supabase.storage
    .from('attachments')
    .getPublicUrl(path)
  return publicUrl
}
```

## Anti-Patterns to Avoid

### Anti-Pattern 1: Global State Store for Everything
**What:** Putting ticket data, filters, UI state, and realtime state into a single Redux/Zustand store.
**Why bad:** Creates coupling between unrelated concerns. URL state, server state, and ephemeral UI state have different lifecycles and different invalidation rules.
**Instead:** Use nuqs for URL state, server actions + Realtime for server state, React useState/useReducer for local UI state. No global store needed.

### Anti-Pattern 2: Polling Instead of Realtime
**What:** Using setInterval to re-fetch ticket lists or comments every N seconds.
**Why bad:** Wastes bandwidth, introduces delay (up to N seconds stale), and scales poorly with concurrent users.
**Instead:** Supabase Postgres Changes for authoritative data updates, Presence for user awareness.

### Anti-Pattern 3: Full Page Reloads on Ticket Selection
**What:** Using Next.js dynamic routes like `/desk/tickets/[id]` as separate pages for each ticket, causing the entire 4-column layout to unmount and remount.
**Why bad:** Destroys Realtime channel connections, Presence state, scroll position in ticket list, composer draft content, and panel resize state. Agent loses context on every ticket switch.
**Instead:** Keep ticket ID in URL search params (`?ticket=uuid`). The TicketDetail panel is a client-side component that reads the param and fetches/swaps data without unmounting the layout. The `/desk/tickets/[id]` route should only exist for deep-link entry points that redirect to `?ticket=id`.

### Anti-Pattern 4: One Realtime Channel Per Component
**What:** Each component (composer, properties, timeline) subscribes to its own Supabase Realtime channel.
**Why bad:** Multiplies WebSocket connections. Supabase has per-project connection limits (200 concurrent on free tier, 500 on Pro).
**Instead:** One channel per ticket (`ticket:<tenantId>:<ticketId>`), shared via React Context. Components filter events by type within the single channel.

### Anti-Pattern 5: Storing Draft Comments in Database
**What:** Auto-saving every keystroke of a draft reply to the database.
**Why bad:** Creates excessive write load, stale drafts that never get sent, and cleanup complexity.
**Instead:** Store drafts in localStorage keyed by ticket ID. Broadcast typing state via Realtime (ephemeral, no persistence).

### Anti-Pattern 6: Bypassing RLS with Service Role Key
**What:** Using `SUPABASE_SERVICE_ROLE_KEY` in server actions to skip RLS.
**Why bad:** Breaks multi-tenancy guarantees. One bug could expose another tenant's data.
**Instead:** Always use the user's session context. The JWT hook already injects `organization_id` and `user_role` into every token.

## Component Architecture for the Desk Layout

```
src/app/(desk)/layout.tsx              -- DeskLayout (RSC: auth check, user data fetch)
  |
  +-- src/app/(desk)/desk/page.tsx     -- Redirects to /desk/tickets
  |
  +-- src/app/(desk)/desk/tickets/
      |
      +-- layout.tsx                   -- (optional) tickets section layout
      |
      +-- page.tsx                     -- TicketListPage (RSC: initial ticket fetch, passes to client)
      |
      +-- _components/
          +-- icon-sidebar.tsx         -- Column 1: nav icons
          +-- views-panel.tsx          -- Column 2: saved views list
          +-- ticket-list-panel.tsx    -- Column 3: virtualized ticket list
          +-- ticket-list-item.tsx     -- Single row in ticket list
          +-- ticket-filters.tsx       -- Filter chips above list
          +-- desk-workspace.tsx       -- The 4-column ResizablePanelGroup wrapper
          +-- ticket-detail.tsx        -- Column 4: conversation + properties
          +-- ticket-composer.tsx      -- Reply/note composer within detail
          +-- properties-panel.tsx     -- Right sidebar within Col4
          +-- collaboration-banner.tsx -- "Agent X is also viewing"
          +-- status-dropdown.tsx      -- Status change dropdown with confirmation
          +-- template-picker.tsx      -- Canned response picker for composer
          +-- transfer-modal.tsx       -- Transfer ticket to another agent/dept
```

### State Management Breakdown

| State Category | Storage | Library/Pattern | Example |
|----------------|---------|-----------------|---------|
| Navigation (active view, selected ticket) | URL search params | `nuqs` | `?view=unassigned&ticket=abc-123` |
| Ticket data (list, detail, comments) | Server + RSC cache | Server Components + `revalidatePath` | Fetched in RSC, updated via Realtime |
| Realtime collaboration (viewers, typing) | In-memory (ephemeral) | Supabase Realtime + React Context | Who is viewing, who is typing, field locks |
| UI preferences (panel sizes) | localStorage | `react-resizable-panels` auto-persist | Panel widths remembered across sessions |
| Draft replies | localStorage | Custom hook (`useDraft`) | Keyed by ticket ID, auto-restored |
| Form state (composer content, property edits) | React state | `useState` / `useReducer` | Local to component lifecycle |
| Filter/sort state | URL search params | `nuqs` | `?status=open&priority=urgent&sort=created_desc` |

## Scalability Considerations

| Concern | At 100 users | At 10K users | At 1M users |
|---------|--------------|--------------|-------------|
| Ticket list rendering | Direct query, no virtualization | Virtualization + cursor pagination | Full-text search + cursor pagination |
| Realtime channels | One per ticket, well within limits | Monitor connection count (500 Pro limit) | Custom WebSocket layer or partitioned channels |
| RLS performance | Negligible overhead | Indexes on tenant_id critical (already exist) | Consider table partitioning by tenant |
| Search | PostgreSQL FTS sufficient | FTS with GIN indexes (already exist) | External search engine (Typesense/Meilisearch) |
| File attachments | Supabase Storage direct | CDN in front of Storage | Dedicated object storage (S3 compatible) |

## Suggested Build Order

Build order is driven by dependency chains. Later phases depend on earlier ones being stable.

```
Phase 1: Desk Shell (Layout + Navigation)
   |-- DeskLayout with ResizablePanelGroup (4 columns)
   |-- IconSidebar with navigation
   |-- ViewsPanel with hardcoded default views
   |-- Empty TicketListPanel and TicketDetail shells
   |
   Dependencies: None (shadcn Resizable already installed)
   Enables: Everything else in Desk

Phase 2: Ticket List + Selection
   |-- TicketListPanel fetching tickets from DB
   |-- URL state for view + selected ticket (install nuqs)
   |-- Ticket list item with badges (status, priority, SLA)
   |-- Virtualization for large lists (@tanstack/react-virtual)
   |-- Ticket filters (status, priority, assignee)
   |
   Dependencies: Phase 1 (shell exists)
   Enables: Ticket detail, bulk actions

Phase 3: Ticket Detail + Composer
   |-- TicketDetail loading selected ticket data
   |-- Timeline (comments + history merged chronologically)
   |-- TicketComposer (public reply / internal note toggle)
   |-- Rich text toolbar (bold, italic, file upload via Tiptap)
   |-- Properties panel (status, priority, assignee, department, category, tags)
   |
   Dependencies: Phase 2 (ticket selection works)
   Enables: Realtime collaboration, portal ticket view

Phase 4: Realtime Collaboration
   |-- RealtimeProvider (channel per ticket via React Context)
   |-- Presence: who is viewing this ticket (avatar stack)
   |-- CollaborationBanner with "Take Control" action
   |-- Broadcast: typing indicators below composer
   |-- Broadcast: field focus/lock indicators (orange border + avatar)
   |-- Postgres Changes: live comment and status updates in timeline
   |
   Dependencies: Phase 3 (detail view exists to attach collaboration UI)
   Enables: True multi-agent concurrent workflow

Phase 5: Portal (Requester Interface)
   |-- Simplified ticket list (my tickets only, RLS enforced)
   |-- Ticket detail (public comments only, internal notes hidden by RLS)
   |-- New ticket form with category selection
   |-- KB article suggestions on ticket creation (search existing articles)
   |
   Dependencies: Phase 3 (shares server actions and Supabase queries)
   Enables: End-to-end ticket lifecycle (requester -> agent -> resolution)

Phase 6: Knowledge Base
   |-- Article CRUD (create, edit, publish/draft toggle)
   |-- Article viewer with full-text search (FTS migration exists)
   |-- "Add to KB" action from ticket detail
   |-- Portal KB browsing by category
   |
   Dependencies: Phase 3 (article creation from ticket context)
   Can start partially in parallel with Phase 4
```

**Phase ordering rationale:**
- Phases 1-3 are strictly sequential (shell -> list -> detail) because each depends on the previous
- Phase 4 (Realtime) must come after Phase 3 because collaboration UI attaches to the ticket detail
- Phase 5 (Portal) can start once Phase 3 is stable since it reuses the same server actions
- Phase 6 (KB) is the most independent and can overlap with Phase 4 or 5

## Sources

- [Zendesk Agent Workspace](https://support.zendesk.com/hc/en-us/articles/4408821259930-About-the-Zendesk-Agent-Workspace) -- layout architecture reference (HIGH confidence)
- [Zendesk Custom Layouts](https://support.zendesk.com/hc/en-us/articles/5447690090138-About-custom-layouts-with-layout-builder) -- component boundaries pattern (HIGH confidence)
- [Zendesk Context Panel](https://support.zendesk.com/hc/en-us/articles/4408836526362-Using-the-context-panel-in-the-Zendesk-Agent-Workspace) -- right panel architecture (HIGH confidence)
- [react-resizable-panels](https://github.com/bvaughn/react-resizable-panels) -- already installed via shadcn Resizable (HIGH confidence)
- [Supabase Realtime Docs](https://supabase.com/docs/guides/realtime) -- Broadcast, Presence, Postgres Changes APIs (HIGH confidence)
- [Supabase Presence](https://supabase.com/docs/guides/realtime/presence) -- presence tracking API (HIGH confidence)
- [Supabase Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes) -- DB change listeners (HIGH confidence)
- [nuqs](https://nuqs.dev/) -- URL state management, used by Supabase/Vercel, 6kB (HIGH confidence)
- [React State Management 2025](https://www.developerway.com/posts/react-state-management-2025) -- state categorization patterns (MEDIUM confidence)
- [@tanstack/react-virtual](https://tanstack.com/virtual/latest) -- list virtualization for 2000+ items (HIGH confidence)
