---
phase: 4
slug: knowledge-base
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-03-10
---

# Phase 4 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest 4.x + @testing-library/react 16.x |
| **Config file** | `vitest.config.ts` (exists) |
| **Quick run command** | `npx vitest run tests/knowledge/ --reporter=verbose` |
| **Full suite command** | `npx vitest run --reporter=verbose` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run tests/knowledge/ --reporter=verbose`
- **After every plan wave:** Run `npx vitest run --reporter=verbose`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| 04-01-01 | 01 | 1 | KB-01 | unit | `npx vitest run tests/knowledge/create-article.test.ts -x` | ❌ W0 | ⬜ pending |
| 04-01-02 | 01 | 1 | KB-02 | unit | `npx vitest run tests/knowledge/publish-article.test.ts -x` | ❌ W0 | ⬜ pending |
| 04-01-03 | 01 | 1 | KB-03 | unit | `npx vitest run tests/knowledge/ticket-to-kb.test.ts -x` | ❌ W0 | ⬜ pending |
| 04-01-04 | 01 | 1 | KB-04 | unit | `npx vitest run tests/knowledge/search-articles.test.ts -x` | ❌ W0 | ⬜ pending |
| 04-01-05 | 01 | 1 | KB-05 | unit | `npx vitest run tests/knowledge/article-categories.test.ts -x` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/knowledge/create-article.test.ts` — stubs for KB-01
- [ ] `tests/knowledge/publish-article.test.ts` — stubs for KB-02
- [ ] `tests/knowledge/ticket-to-kb.test.ts` — stubs for KB-03
- [ ] `tests/knowledge/search-articles.test.ts` — stubs for KB-04
- [ ] `tests/knowledge/article-categories.test.ts` — stubs for KB-05
- [ ] `tests/helpers/supabase-mock.ts` — shared Supabase mock (may exist from previous phases)

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Tiptap rich text rendering | KB-01 | Visual editor behavior | Create article, verify toolbar, formatting, and preview |
| KB article view from portal | KB-05 | Cross-layout rendering | Navigate portal, verify article renders correctly |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
