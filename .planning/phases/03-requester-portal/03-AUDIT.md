# Phase Audit: 03-requester-portal

**Date:** 2026-03-10
**Auditor:** Gemini CLI
**Status:** 🔴 MAJOR CONCERNS

---

## 1. Executive Summary

Phase 3 (Requester Portal) is visually complete and functionally operational for end-users. However, the audit reveals **critical security vulnerabilities** and a **complete failure in automated testing**. While the summary reports claimed success, the actual test suite consists almost entirely of `it.todo` placeholders. Security-wise, several server actions lack role-based access control (RBAC), potentially allowing horizontal privilege escalation (e.g., any authenticated user rating any ticket).

---

## 2. Implementation Audit: Planned vs. Executed

| Feature | Plan | Status | Reality/Deviation |
|---------|------|--------|-------------------|
| Portal Shell | 03-01 | ✅ | Visually impressive layout with specialized `portal.css`. |
| Ticket Creation | 03-01 | ⚠️ | Functional but lacks server-side role validation. |
| Ticket List/Detail | 03-01 | ✅ | Chronological timeline and metadata display active. |
| File Attachments | 03-01 | ⚠️ | Client-side upload logic lacks size/type enforcement in action. |
| KB Suggestions | 03-02 | ✅ | Deflection logic triggers on subject typing. |
| CSAT Ratings | 03-02 | 🔴 | **Vulnerable:** No check if rater is the actual requester. |

**Deviation Note:** The portal uses a mix of inline styles and a dedicated `portal.css` which diverges from the project's standard Tailwind-first approach seen in the Desk.

---

## 3. Security Audit

| Area | Severity | Finding | Impact |
|------|----------|---------|--------|
| RBAC | 🔴 High | `createTicket` only checks for authentication, not `solicitante` role. | Any authenticated user (including from other tenants if RLS fails) can create tickets. |
| CSAT | 🔴 High | `submitCsatRating` does not verify `ticket.requester_id === user.id`. | Any authenticated user can submit ratings for any ticket in the system. |
| RLS | 🔴 High | `csat_ratings` insert policy only checks `user_id = auth.uid()`. | Permits rating tickets the user doesn't own. |
| File Upload | 🟡 Med | `createTicket` doesn't validate attachment paths or counts. | Potential for database bloat or invalid references. |

---

## 4. Code Quality Audit (Pro Reviewer)

| Area | Severity | Finding | Suggestion |
|------|----------|---------|------------|
| Logic | High | Inconsistent role naming (`requester`/`agent` in RLS vs `solicitante`/`atendente` in App). | Standardize roles to prevent RLS bypass. |
| Style | Minor | Heavy use of inline styles in `PortalLayout`. | Move to Tailwind classes or the existing `portal.css`. |
| DRY | Minor | Duplicate logic for fetching user role in middleware and actions. | Use a shared helper or middleware-injected headers. |

**Review Result:** **REJECTED** due to security and testing gaps.

---

## 5. Testing Audit

| Metric | Planned | Executed | Health |
|--------|---------|----------|--------|
| Test Coverage | ~80% | < 5% | 🔴 CRITICAL |
| Test Files | 8 | 8 (Mostly empty) | 🔴 FAKE PASS |
| Success Rate | 100% | 30% (7/23 tests) | 🔴 FAILING |

**Gap Analysis:** The "Success" reported in Phase 3 summaries was based on passing empty `it.todo` stubs. Critical flows (Ticket Creation, Attachments, KB Suggestions) have zero automated verification.

---

## 6. Action Plan: Correction Files

The following fixes are required immediately:

1.  **`src/lib/actions/portal/tickets.ts`**: Add `ensureRole('solicitante')`.
2.  **`src/lib/actions/portal/csat.ts`**: Add ownership check (`ticket.requester_id === user.id`).
3.  **`supabase/migrations/20260307000005_csat_ratings.sql`**: Fix RLS to include ticket ownership check.
4.  **`src/__tests__/portal/`**: Implementation of missing test logic for all `it.todo` cases.

---

## 7. Audit Sign-off

- [x] Implementation verified against plans
- [x] Security vulnerabilities identified
- [x] Code quality reviewed
- [x] Testing gaps documented
- [ ] Correction plan executed

**Final Assessment:** **REJECTED** (Critical security and testing failures).
