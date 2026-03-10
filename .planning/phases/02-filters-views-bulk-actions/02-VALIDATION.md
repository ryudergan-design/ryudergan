---
phase: 02
slug: filters-views-bulk-actions
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-10
---

# Phase 02 -- Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 + @testing-library/react 16.3.2 |
| **Config file** | `vitest.config.ts` |
| **Quick run command** | `npx vitest run --reporter=verbose` |
| **Full suite command** | `npx vitest run --reporter=verbose` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --reporter=verbose`
- **After every plan wave:** Run `npx vitest run --reporter=verbose`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 02-00-01 | 00 | 0 | FILT-01,FILT-02,FILT-04,FILT-05 | scaffold | `npx vitest run tests/filters tests/views --passWithNoTests` | Yes (creates) | pending |
| 02-00-02 | 00 | 0 | BULK-01,BULK-02,SRCH-01,SRCH-03 | scaffold | `npx vitest run tests/bulk tests/search --passWithNoTests` | Yes (creates) | pending |
| 02-01-01 | 01 | 1 | FILT-01 | unit | `npx vitest run tests/filters/parse-filters.test.ts` | W0 | pending |
| 02-01-02 | 01 | 1 | FILT-02,FILT-05 | unit | `npx vitest run tests/filters/text-search.test.ts tests/views/view-counts.test.ts` | W0 | pending |
| 02-02-01 | 02 | 2 | SRCH-01,SRCH-03 | unit | `npx vitest run tests/search/global-search.test.ts tests/search/fts-query.test.ts` | W0 | pending |
| 02-03-01 | 03 | 3 | FILT-04 | unit | `npx vitest run tests/views/saved-views.test.ts` | W0 | pending |
| 02-03-02 | 03 | 3 | BULK-01,BULK-02 | unit | `npx vitest run tests/bulk/ticket-selection.test.ts tests/bulk/bulk-update.test.ts` | W0 | pending |
| 02-03-03 | 03 | 3 | FILT-01,FILT-06,BULK-01,SRCH-01 | integration | `npx tsc --noEmit src/app/\(desk\)/desk/tickets/page.tsx src/app/\(desk\)/desk/layout.tsx` | Phase 1 | pending |

*Status: pending -- green -- red -- flaky*

---

## Wave 0 Requirements

Handled by **02-00-PLAN.md** (Wave 0):

- [ ] `tests/filters/parse-filters.test.ts` -- stubs for FILT-01 URL param parsing
- [ ] `tests/filters/text-search.test.ts` -- stubs for FILT-02 debounce behavior
- [ ] `tests/views/saved-views.test.ts` -- stubs for FILT-04 CRUD validation
- [ ] `tests/views/view-counts.test.ts` -- stubs for FILT-05 count query logic
- [ ] `tests/bulk/ticket-selection.test.ts` -- stubs for BULK-01 selection state
- [ ] `tests/bulk/bulk-update.test.ts` -- stubs for BULK-02/03/04 action schemas
- [ ] `tests/search/global-search.test.ts` -- stubs for SRCH-01 result grouping
- [ ] `tests/search/fts-query.test.ts` -- stubs for SRCH-03 FTS query construction
- [ ] `tests/helpers/supabase-mock.ts` -- shared Supabase mock (may exist from Phase 1)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Active filter visual indicator (blue bg) | FILT-01 | CSS visual change | Activate filter, verify blue background on trigger button |
| Active view highlight in panel | FILT-06 | CSS visual state | Click a view, verify it shows highlighted state |
| Keyboard navigation in command palette | SRCH-01 | Complex keyboard interaction | Open Ctrl+K, use arrows, Enter, Esc |
| Confirmation dialog before bulk action | BULK-02/03/04 | UI interaction flow | Select tickets, click bulk action, verify dialog appears |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references (02-00-PLAN.md)
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
