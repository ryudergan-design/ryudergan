---
phase: 02-filters-views-bulk-actions
plan: 01
subsystem: ui, database, api
tags: [supabase, react, popover, command, url-params, fts, tsvector]

# Dependency graph
requires:
  - phase: 01-project-setup-design-system
    provides: "Base ticket types, Supabase client, shadcn UI components"
provides:
  - "ViewFilter/SavedView/DefaultView type definitions"
  - "saved_views table migration with RLS"
  - "global_search_with_snippets RPC with ts_headline"
  - "getFilteredTickets and getViewCounts server-side queries"
  - "useTicketFilters hook for URL-based filter state"
  - "MultiSelectFilter, DateRangeFilter, TicketFilters UI components"
affects: [02-02-saved-views, 02-03-bulk-actions, 03-requester-portal]

# Tech tracking
tech-stack:
  added: [use-debounce]
  patterns: [url-as-filter-state, popover-command-multiselect, thenable-mock-supabase]

key-files:
  created:
    - src/types/views.ts
    - src/hooks/use-ticket-filters.ts
    - src/lib/queries/ticket-filters.ts
    - supabase/migrations/20260310000010_saved_views.sql
    - supabase/migrations/20260310000011_search_snippets_rpc.sql
    - src/app/(desk)/desk/tickets/_components/multi-select-filter.tsx
    - src/app/(desk)/desk/tickets/_components/date-range-filter.tsx
    - src/app/(desk)/desk/tickets/_components/ticket-filters.tsx
  modified:
    - tests/filters/parse-filters.test.ts
    - tests/filters/text-search.test.ts
    - tests/views/view-counts.test.ts

key-decisions:
  - "URL search params as single source of truth for filter state"
  - "DEFAULT_VIEWS uses __CURRENT_USER__ placeholder replaced at query time"
  - "past-due view uses .or() combining due_at and sla_resolution_due_at"
  - "Debounced text search at 300ms to avoid excessive URL pushes"

patterns-established:
  - "URL-based filter state: useTicketFilters reads/writes URLSearchParams via Next.js router"
  - "Popover+Command multi-select: reusable pattern for all filter dropdowns"
  - "Thenable mock Supabase: createMockSupabase with .then for await-compatible query chains"

requirements-completed: [FILT-01, FILT-02, FILT-03, FILT-05, FILT-06]

# Metrics
duration: 2min
completed: 2026-03-10
---

# Phase 2 Plan 01: Filter Infrastructure & UI Summary

**ViewFilter types with URL serialization, saved_views migration, search snippets RPC, filtered query functions, and multi-select filter bar with 4 dropdowns + text search**

## Performance

- **Duration:** 2 min
- **Started:** 2026-03-10T20:05:29Z
- **Completed:** 2026-03-10T20:07:43Z
- **Tasks:** 2
- **Files modified:** 11

## Accomplishments
- ViewFilter/SavedView/DefaultView types with parseFiltersFromParams/serializeFiltersToParams round-trip helpers
- saved_views table with RLS (own rows only, tenant check on insert) and global_search_with_snippets RPC with ts_headline snippet generation
- getFilteredTickets applies ViewFilter to Supabase query builder with pagination; getViewCounts runs 5 parallel head-only count queries
- Filter bar UI with MultiSelectFilter (Popover+Command), DateRangeFilter (Calendar range), and debounced text search input
- 22 tests passing across parse-filters, text-search, and view-counts test suites

## Task Commits

Each task was committed atomically:

1. **Task 1: Types, migrations, and filter query infrastructure** - `2579207` (feat)
2. **Task 2: Filter bar UI with multi-select dropdowns and text search** - `17f619e` (feat)

## Files Created/Modified
- `src/types/views.ts` - ViewFilter, SavedView, DefaultView types + URL param serialization
- `src/hooks/use-ticket-filters.ts` - Hook reading/writing URL search params as filter state
- `src/lib/queries/ticket-filters.ts` - getFilteredTickets, getViewCounts, getCustomViewCounts
- `supabase/migrations/20260310000010_saved_views.sql` - saved_views table with RLS
- `supabase/migrations/20260310000011_search_snippets_rpc.sql` - Search RPC with ts_headline
- `src/app/(desk)/desk/tickets/_components/multi-select-filter.tsx` - Reusable multi-select dropdown
- `src/app/(desk)/desk/tickets/_components/date-range-filter.tsx` - Date range picker filter
- `src/app/(desk)/desk/tickets/_components/ticket-filters.tsx` - Composed filter bar
- `tests/filters/parse-filters.test.ts` - 11 tests for URL param parsing/serialization
- `tests/filters/text-search.test.ts` - 6 tests for filter hook behavior
- `tests/views/view-counts.test.ts` - 4 tests for view count queries

## Decisions Made
- URL search params as single source of truth for filter state (no React state duplication)
- DEFAULT_VIEWS uses `__CURRENT_USER__` placeholder for my-tickets, replaced at query time
- past-due view uses `.or()` combining `due_at` and `sla_resolution_due_at` for SLA breach detection
- Debounced text search at 300ms via use-debounce to prevent excessive router pushes
- Active filters indicated with blue background (bg-blue-50 border-blue-200 text-blue-700) + badge count

## Deviations from Plan

None - plan executed exactly as written. All files already existed from prior wave execution and needed only verification and commit.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Filter infrastructure complete, ready for saved views CRUD (02-02) and bulk actions (02-03)
- TicketFilters component ready to integrate into ticket queue page
- getFilteredTickets ready to replace existing ticket list queries

---
*Phase: 02-filters-views-bulk-actions*
*Completed: 2026-03-10*
