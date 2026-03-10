---
phase: 02-filters-views-bulk-actions
plan: 00
subsystem: testing
tags: [vitest, test-stubs, supabase-mock, tdd-scaffold]

requires:
  - phase: 01-desk-shell-ticket-core
    provides: vitest config and project structure
provides:
  - 8 test stub files for Phase 2 plans (filters, views, bulk, search)
  - Shared Supabase mock helper with chainable query methods
  - Test setup files for vitest
affects: [02-01, 02-02, 02-03, 02-04]

tech-stack:
  added: []
  patterns:
    - "createMockSupabase factory for chainable Supabase client mocking"
    - "it.todo() stubs for TDD-ready test scaffolds"

key-files:
  created:
    - tests/helpers/supabase-mock.ts
    - tests/filters/parse-filters.test.ts
    - tests/filters/text-search.test.ts
    - tests/views/saved-views.test.ts
    - tests/views/view-counts.test.ts
    - tests/bulk/ticket-selection.test.ts
    - tests/bulk/bulk-update.test.ts
    - tests/search/global-search.test.ts
    - tests/search/fts-query.test.ts
    - tests/setup.ts
    - src/test/setup.ts
  modified: []

key-decisions:
  - "createMockSupabase uses thenable pattern (queryBuilder.then) so awaited queries resolve correctly"
  - "Test setup files created for both tests/ and src/test/ to match vitest.config.ts setupFiles"

patterns-established:
  - "Supabase mock pattern: createMockSupabase(overrides?) returns mock client with chainable .from().select().eq() etc"
  - "Test stub pattern: it.todo() stubs organized by describe blocks matching future implementation modules"

requirements-completed: [FILT-01, FILT-02, FILT-04, FILT-05, BULK-01, BULK-02, SRCH-01, SRCH-03]

duration: 4min
completed: 2026-03-10
---

# Phase 2 Plan 00: Wave 0 Test Stubs Summary

**8 vitest test stub files with 40 todo tests plus shared createMockSupabase helper for Phase 2 TDD scaffold**

## Performance

- **Duration:** 4 min
- **Started:** 2026-03-10T19:34:53Z
- **Completed:** 2026-03-10T19:39:00Z
- **Tasks:** 2
- **Files modified:** 11

## Accomplishments
- Created shared Supabase mock helper with chainable query methods, auth mock, and storage mock
- Scaffolded 40 todo tests across 8 test files covering filters, views, bulk actions, and search
- All test files discoverable by vitest with --passWithNoTests flag

## Task Commits

Each task was committed atomically:

1. **Task 1: Supabase mock helper and filter/view test stubs** - `d886938` (test)
2. **Task 2: Bulk action and search test stubs** - `c4c6e13` (test)

## Files Created/Modified
- `tests/helpers/supabase-mock.ts` - Shared mock factory with createMockSupabase, createMockUser, createMockTenantId
- `tests/filters/parse-filters.test.ts` - 9 todo stubs for URL param filter parsing
- `tests/filters/text-search.test.ts` - 4 todo stubs for useTicketFilters hook
- `tests/views/saved-views.test.ts` - 4 todo stubs for saved view CRUD actions
- `tests/views/view-counts.test.ts` - 3 todo stubs for view count queries
- `tests/bulk/ticket-selection.test.ts` - 7 todo stubs for useTicketSelection hook
- `tests/bulk/bulk-update.test.ts` - 6 todo stubs for bulk update action schemas
- `tests/search/global-search.test.ts` - 4 todo stubs for CommandPalette search
- `tests/search/fts-query.test.ts` - 3 todo stubs for FTS query construction
- `tests/setup.ts` - Test setup for Phase 2+ tests
- `src/test/setup.ts` - Test setup for src-level tests

## Decisions Made
- createMockSupabase uses thenable pattern so awaited queries resolve correctly without needing explicit .then() calls
- Both test setup files created to match vitest.config.ts setupFiles array (tests/setup.ts and src/test/setup.ts)

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] Created missing test setup files**
- **Found during:** Task 1 (before creating test stubs)
- **Issue:** vitest.config.ts references setupFiles [./src/test/setup.ts, ./tests/setup.ts] but neither existed
- **Fix:** Created both setup files with minimal content
- **Files modified:** tests/setup.ts, src/test/setup.ts
- **Verification:** vitest runs without setup file errors

---

**Total deviations:** 1 auto-fixed (1 blocking)
**Impact on plan:** Essential for vitest to run. No scope creep.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- All 8 test stub files ready for Plans 02-01 through 02-04 to implement real assertions
- Supabase mock helper importable from any test file via relative path
- vitest runs cleanly with all stubs in todo state

---
*Phase: 02-filters-views-bulk-actions*
*Completed: 2026-03-10*
