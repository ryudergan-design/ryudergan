# Codebase Concerns

**Analysis Date: 2026-03-10**

## Tech Debt

**View Counts Queries:**
- Issue: `getViewCounts` and `getCustomViewCounts` execute multiple parallel DB queries to fetch badge counts for the sidebar.
- Files: `src/lib/queries/ticket-filters.ts`
- Impact: Increased database load and latency as the number of saved views or concurrent users grows.
- Fix approach: Implement a single RPC in Postgres to return all counts in one roundtrip, or implement a caching strategy for these counts.

**Hardcoded Error Messages:**
- Issue: Error messages in server actions (e.g., "Voce precisa estar logado") are hardcoded in Portuguese.
- Files: `src/lib/actions/ticket-actions.ts`, `src/lib/actions/upload-actions.ts`
- Impact: Difficult to support multiple languages (i18n) and inconsistent with potential future UI requirements.
- Fix approach: Introduce a localization framework and move strings to translation files.

## Test Coverage Gaps

**Portal Functionality:**
- What's not tested: Core portal features including ticket creation, attachments, CSAT ratings, and knowledge base browsing.
- Files: `src/__tests__/portal/*.test.ts` (Found 23 `it.todo` instances).
- Risk: High risk of regressions in the user-facing portal as features are implemented without verified tests.
- Priority: High

## Fragile Areas

**Auth Middleware:**
- Files: `src/middleware.ts`
- Why fragile: It handles a high volume of responsibilities: session refreshing, public/static route filtering, role-based access control (RBAC), and manual JWT decoding.
- Safe modification: Extract routing logic into a separate, testable utility and add unit tests specifically for RBAC rules.
- Test coverage: Low.

## Security Considerations

**Tenant Context Fallback:**
- Risk: `getTenantId` relies on a DB fallback if the `organization_id` claim is missing from the JWT.
- Files: `src/lib/get-tenant-id.ts`
- Current mitigation: Database lookup ensures the ID is eventually found.
- Recommendations: Monitor for instances where the JWT claim is missing, as this indicates a failure in the `custom_access_token_hook` or session refresh mechanism.

---

*Concerns audit: 2026-03-10*
