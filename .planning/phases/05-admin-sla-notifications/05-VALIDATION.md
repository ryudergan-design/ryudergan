---
phase: 5
slug: admin-sla-notifications
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-03-10
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | vitest 4.0.18 + @testing-library/react 16.3.2 |
| **Config file** | vitest.config.ts |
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
| 05-00-01 | 00 | 0 | (infra) | scaffold | `npx vitest run tests/helpers/supabase-mock.ts --reporter=verbose` | Wave 0 creates | pending |
| 05-00-02 | 00 | 0 | ALL | scaffold | `npx vitest run tests/ --reporter=verbose` | Wave 0 creates | pending |
| 05-01-01 | 01 | 1 | (migration) | syntax | `npx supabase db diff --local` | N/A | pending |
| 05-01-02 | 01 | 1 | (admin shell) | build | `npx next build` | N/A | pending |
| 05-01-03 | 01 | 1 | ADMN-03, ADMN-04 | unit | `npx vitest run tests/admin/departments.test.ts tests/admin/categories.test.ts --reporter=verbose` | Wave 0 | pending |
| 05-02-01 | 02 | 2 | ADMN-01, ADMN-02 | unit | `npx vitest run tests/admin/users.test.ts --reporter=verbose` | Wave 0 | pending |
| 05-02-02 | 02 | 2 | ADMN-01, ADMN-02 | build | `npx next build` | N/A | pending |
| 05-03-01 | 03 | 2 | SLA-01, SLA-02, SLA-03, SLA-04 | unit | `npx vitest run tests/sla/sla-calculator.test.ts tests/sla/sla-policies.test.ts tests/sla/business-hours.test.ts --reporter=verbose` | Wave 0 | pending |
| 05-03-02 | 03 | 2 | SLA-01, SLA-02 | build | `npx next build` | N/A | pending |
| 05-04-01 | 04 | 3 | SLA-03, SLA-04 | unit | `npx vitest run tests/sla/sla-calculator.test.ts --reporter=verbose` | Wave 0 | pending |
| 05-04-02 | 04 | 3 | SLA-03, SLA-04 | build | `npx next build` | N/A | pending |
| 05-05-01 | 05 | 2 | SETT-01, SETT-02 | unit | `npx vitest run tests/admin/templates.test.ts tests/notifications/settings.test.ts --reporter=verbose` | Wave 0 | pending |
| 05-05-02 | 05 | 2 | SETT-03 | unit | `npx vitest run tests/notifications/send-notification.test.ts --reporter=verbose` | Wave 0 | pending |
| 05-05-03 | 05 | 2 | SETT-03 | build | `npx next build` | N/A | pending |

*Status: pending / green / red / flaky*

---

## Wave 0 Requirements (Plan 05-00)

- [ ] `src/test/setup.ts` — vitest setup file
- [ ] `tests/helpers/supabase-mock.ts` — shared Supabase mock fixtures
- [ ] `tests/admin/users.test.ts` — stubs for ADMN-01, ADMN-02
- [ ] `tests/admin/departments.test.ts` — stubs for ADMN-03
- [ ] `tests/admin/categories.test.ts` — stubs for ADMN-04
- [ ] `tests/sla/sla-policies.test.ts` — stubs for SLA-01
- [ ] `tests/sla/business-hours.test.ts` — stubs for SLA-02
- [ ] `tests/sla/sla-calculator.test.ts` — stubs for SLA-03, SLA-04
- [ ] `tests/admin/templates.test.ts` — stubs for SETT-01
- [ ] `tests/notifications/settings.test.ts` — stubs for SETT-02
- [ ] `tests/notifications/send-notification.test.ts` — stubs for SETT-03

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| SLA badge visual colors (green/yellow/red) | SLA-03 | CSS visual rendering | Open ticket with different SLA states, verify badge colors match thresholds |
| Email template rendering in real email clients | SETT-03 | Cross-client rendering | Send test emails via Resend, check rendering in Gmail/Outlook |
| User invite flow end-to-end | ADMN-01 | Requires real Supabase auth | Invite user, verify email received, click link, confirm profile created |
| Business hours timezone behavior | SLA-04 | Requires timezone simulation | Configure timezone, verify SLA timer pauses at correct times |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
