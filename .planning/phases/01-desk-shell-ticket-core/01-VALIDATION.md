---
phase: 01
slug: desk-shell-ticket-core
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-09
---

# Phase 01 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 + @testing-library/react 16.3.2 |
| **Config file** | `vitest.config.ts` (exists) |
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
| 01-01-01 | 01 | 0 | TICK-01 | unit | `npx vitest run tests/tickets/create-ticket.test.ts -x` | ❌ W0 | ⬜ pending |
| 01-01-02 | 01 | 0 | TICK-02 | unit | `npx vitest run tests/tickets/update-status.test.ts -x` | ❌ W0 | ⬜ pending |
| 01-01-03 | 01 | 0 | COMP-01 | unit | `npx vitest run tests/composer/add-comment.test.ts -x` | ❌ W0 | ⬜ pending |
| 01-01-04 | 01 | 0 | COMP-02 | unit | `npx vitest run tests/composer/add-comment.test.ts -t "internal" -x` | ❌ W0 | ⬜ pending |
| 01-01-05 | 01 | 0 | COMP-06 | unit | `npx vitest run tests/composer/draft-save.test.ts -x` | ❌ W0 | ⬜ pending |
| 01-01-06 | 01 | 0 | FILE-03 | unit | `npx vitest run tests/storage/upload.test.ts -x` | ❌ W0 | ⬜ pending |
| 01-01-07 | 01 | 0 | TIME-01 | unit | `npx vitest run tests/timeline/build-timeline.test.ts -x` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/setup.ts` — shared test setup (referenced in vitest.config but deleted)
- [ ] `src/test/setup.ts` — shared test setup (referenced in vitest.config but deleted)
- [ ] `tests/tickets/create-ticket.test.ts` — stubs for TICK-01
- [ ] `tests/tickets/update-status.test.ts` — stubs for TICK-02
- [ ] `tests/composer/add-comment.test.ts` — stubs for COMP-01, COMP-02
- [ ] `tests/composer/draft-save.test.ts` — stubs for COMP-06
- [ ] `tests/storage/upload.test.ts` — stubs for FILE-03
- [ ] `tests/timeline/build-timeline.test.ts` — stubs for TIME-01
- [ ] `tests/helpers/supabase-mock.ts` — shared Supabase mock utilities

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 4-column resizable layout | DESK-01 | Visual/layout behavior | Resize each panel, verify min/max widths |
| Ticket detail loads without navigation | DESK-03 | SPA routing behavior | Click ticket in list, verify URL updates without page reload |
| Rich text formatting toolbar | COMP-03 | Visual Tiptap integration | Toggle bold/italic/underline, verify rendered output |
| Drag-and-drop file upload | FILE-01 | Browser drag event | Drag file onto composer, verify upload starts |
| Inline image preview | FILE-02 | Visual rendering | Upload image, verify inline display in timeline |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending

---

*Phase: 01-desk-shell-ticket-core*
*Validation strategy created: 2026-03-09*
