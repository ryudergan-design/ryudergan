---
phase: 3
slug: requester-portal
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-10
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.0.18 + @testing-library/react 16.3.2 + jsdom 28.1.0 |
| **Config file** | vitest.config.ts (verify exists, create if needed in Wave 0) |
| **Quick run command** | `npx vitest run src/__tests__/portal/ -x` |
| **Full suite command** | `npm test` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run src/__tests__/portal/ -x`
- **After every plan wave:** Run `npm test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 03-01-01 | 01 | 1 | PORT-01 | unit | `npx vitest run src/__tests__/portal/create-ticket.test.ts -x` | ❌ W0 | ⬜ pending |
| 03-01-02 | 01 | 1 | PORT-02 | unit | `npx vitest run src/__tests__/portal/list-tickets.test.ts -x` | ❌ W0 | ⬜ pending |
| 03-01-03 | 01 | 1 | PORT-03 | unit | `npx vitest run src/__tests__/portal/reply-ticket.test.ts -x` | ❌ W0 | ⬜ pending |
| 03-01-04 | 01 | 1 | PORT-04 | unit | `npx vitest run src/__tests__/portal/attachments.test.ts -x` | ❌ W0 | ⬜ pending |
| 03-02-01 | 02 | 1 | PORT-05 | unit | `npx vitest run src/__tests__/portal/layout.test.tsx -x` | ❌ W0 | ⬜ pending |
| 03-02-02 | 02 | 1 | PORT-06 | unit | `npx vitest run src/__tests__/portal/kb-suggestions.test.ts -x` | ❌ W0 | ⬜ pending |
| 03-02-03 | 02 | 1 | PORT-07 | unit | `npx vitest run src/__tests__/portal/kb-browse.test.ts -x` | ❌ W0 | ⬜ pending |
| 03-02-04 | 02 | 1 | PORT-08 | unit | `npx vitest run src/__tests__/portal/csat.test.ts -x` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `vitest.config.ts` — verify exists or create framework config
- [ ] `src/__tests__/portal/` directory — all test stubs for this phase
- [ ] `tests/helpers/supabase-mock.ts` — shared Supabase mock fixtures (deleted, needs recreation)

*Wave 0 must complete before any task verification can run.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Portal visual layout matches design | PORT-05 | Visual/CSS verification | Open /portal, verify header layout, fonts (Sora/DM Sans), navigation links |
| Drag-and-drop file upload UX | PORT-04 | Browser interaction | Drag file onto dropzone, verify preview and upload |
| KB deflection dropdown UX | PORT-06 | Real-time UI behavior | Type 3+ chars in title, verify suggestions appear below field |
| CSAT star rating interaction | PORT-08 | Click interaction | Click stars, verify highlight, submit, verify non-editable |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
