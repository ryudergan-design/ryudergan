---
phase: 01-desk-shell-ticket-core
plan: 01
subsystem: ui
tags: [resizable-panels, supabase-queries, rls, jwt, desk-shell]

requires:
  - phase: none
    provides: base project setup with supabase, shadcn, middleware
provides:
  - 4-column resizable desk shell layout at /desk
  - Icon sidebar with active indicator
  - Topbar with logo, search placeholder, + Novo Ticket button
  - Views panel with 6 default views and live badge counters
  - Empty state with KPI stat cards
  - Ticket query layer (getTickets, getTicketDetail, getViewCounts)
  - Optimized getTenantId (JWT-first, DB fallback)
  - Fixed Storage RLS policies using organization_id
affects: [01-02, 01-03, 02-notifications, 03-sla-engine]

tech-stack:
  added: []
  patterns:
    - "JWT-first tenant resolution via getTenantId"
    - "Ticket query layer with RLS-scoped queries"
    - "Client-side Supabase for view counts and KPIs"
    - "ResizablePanelGroup for multi-column layouts"

key-files:
  created:
    - src/lib/queries/ticket-queries.ts
    - supabase/migrations/20260310000001_fix_storage_rls.sql
    - src/app/(desk)/layout.tsx
    - src/app/(desk)/desk/layout.tsx
    - src/app/(desk)/desk/page.tsx
    - src/app/(desk)/desk/_components/desk-shell.tsx
    - src/app/(desk)/desk/_components/icon-sidebar.tsx
    - src/app/(desk)/desk/_components/topbar.tsx
    - src/app/(desk)/desk/_components/views-panel.tsx
    - src/app/(desk)/desk/_components/empty-state.tsx
  modified:
    - src/lib/get-tenant-id.ts
    - src/components/ui/resizable.tsx

key-decisions:
  - "getTenantId reads JWT organization_id claim first, falls back to DB query only if missing"
  - "Storage RLS uses auth.jwt() ->> 'organization_id' instead of broken user_metadata.tenant_id path"
  - "View counts fetched client-side via getViewCounts with parallel Promise.all queries"

patterns-established:
  - "Desk shell pattern: fixed IconSidebar + ResizablePanelGroup with 3 panels"
  - "Client-side Supabase queries via createClient() from @/lib/supabase/client"
  - "Ticket queries module pattern: typed select strings, RLS-scoped, no manual tenant filtering"

requirements-completed: [DESK-01, DESK-02, DESK-03, DESK-04, DESK-05]

duration: 5min
completed: 2026-03-10
---

# Phase 1 Plan 01: Desk Shell & Ticket Core Summary

**4-column resizable desk workspace with navy sidebar, topbar, views panel with live counters, KPI empty state, and shared ticket query layer with JWT-optimized tenant resolution**

## Performance

- **Duration:** 5 min
- **Started:** 2026-03-10T18:51:41Z
- **Completed:** 2026-03-10T18:57:02Z
- **Tasks:** 2
- **Files modified:** 12

## Accomplishments
- Built the complete 4-column resizable desk shell at /desk with icon sidebar, topbar, views panel, and empty state
- Created reusable ticket query layer (getTickets, getTicketDetail, getViewCounts) with typed Supabase queries
- Optimized getTenantId to read JWT claims before falling back to DB, eliminating unnecessary round-trips
- Fixed Storage RLS policies to use the correct organization_id JWT path

## Task Commits

Each task was committed atomically:

1. **Task 1: Fix cross-cutting blockers and create ticket query layer** - `c52e9e7` (feat)
2. **Task 2: Build 4-column desk shell with topbar, sidebar, views panel, and empty state** - `43535c2` (feat)

## Files Created/Modified
- `src/lib/get-tenant-id.ts` - Optimized to read JWT organization_id before DB fallback
- `supabase/migrations/20260310000001_fix_storage_rls.sql` - Fixed Storage RLS using auth.jwt() ->> 'organization_id'
- `src/lib/queries/ticket-queries.ts` - Ticket query functions (getTickets, getTicketDetail, getViewCounts)
- `src/app/(desk)/layout.tsx` - Pass-through route group layout
- `src/app/(desk)/desk/layout.tsx` - Server layout fetching user and rendering DeskShell
- `src/app/(desk)/desk/page.tsx` - Default page rendering EmptyState
- `src/app/(desk)/desk/_components/desk-shell.tsx` - 4-column resizable shell with state management
- `src/app/(desk)/desk/_components/icon-sidebar.tsx` - Navy sidebar with tooltips and blue active indicator
- `src/app/(desk)/desk/_components/topbar.tsx` - Top bar with logo, search, + Novo Ticket, avatar
- `src/app/(desk)/desk/_components/views-panel.tsx` - 6 default views with live badge counters
- `src/app/(desk)/desk/_components/empty-state.tsx` - KPI cards (Abertos, Pendentes, Resolvidos Hoje)
- `src/components/ui/resizable.tsx` - Fixed direction prop typing for ResizablePanelGroup

## Decisions Made
- getTenantId reads JWT organization_id claim first, falls back to DB query only if missing -- eliminates unnecessary DB calls for every tenant check
- Storage RLS uses `auth.jwt() ->> 'organization_id'` instead of broken `user_metadata.tenant_id` path
- View counts fetched client-side via getViewCounts with parallel Promise.all for performance

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Fixed ResizablePanelGroup direction prop typing**
- **Found during:** Task 2 (Desk Shell build)
- **Issue:** The shadcn ResizablePanelGroup wrapper's type `React.ComponentProps<typeof ResizablePrimitive.Group>` did not properly expose the `direction` prop, causing TS2322
- **Fix:** Added explicit `direction` prop to the GroupProps type intersection
- **Files modified:** src/components/ui/resizable.tsx
- **Verification:** `npx tsc --noEmit` passes clean
- **Committed in:** 43535c2 (Task 2 commit)

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Required for TypeScript compilation. No scope creep.

## Issues Encountered
None beyond the ResizablePanelGroup typing fix documented above.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Desk shell is ready for Plan 02 (ticket list and detail views render inside the shell panels)
- Ticket query layer is ready for consumption by ticket list and detail components
- Views panel is ready to wire selectedView to filter the ticket list

## Self-Check: PASSED

All 12 files verified present. Both task commits verified (c52e9e7, 43535c2).

---
*Phase: 01-desk-shell-ticket-core*
*Completed: 2026-03-10*
