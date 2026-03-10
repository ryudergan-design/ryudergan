# Domain Pitfalls

**Domain:** Multi-tenant helpdesk with realtime collaboration (Next.js 14 + Supabase)
**Researched:** 2026-03-09

## Critical Pitfalls

Mistakes that cause rewrites, data leaks, or major production incidents.

---

### Pitfall 1: Realtime Postgres Changes Leaking Cross-Tenant Data

**What goes wrong:** Supabase Realtime Postgres Changes respects RLS policies, but the RLS check happens per-change-event against the subscribing user's JWT. If a channel is subscribed without proper filters, the server still evaluates every change in the table against every subscriber's RLS policy. At scale this causes two problems: (a) performance degradation as the DB evaluates RLS for every event, and (b) if RLS policies have gaps, tenant data leaks to wrong subscribers.

**Why it happens:** Developers subscribe to `postgres_changes` on the `tickets` table without adding explicit `.eq('tenant_id', currentTenantId)` filters, relying solely on RLS. Supabase documentation confirms that even with RLS, adding explicit filters improves performance and reduces unnecessary evaluation.

**Consequences:** Data leak between tenants; performance cliff at 50+ concurrent connections as every INSERT/UPDATE in tickets triggers RLS evaluation for all subscribers.

**Prevention:**
- Always use explicit `filter` on Realtime subscriptions: `.on('postgres_changes', { event: '*', schema: 'public', table: 'tickets', filter: 'tenant_id=eq.<id>' })`.
- For the `is_i9_member()` super-tenant pattern, create separate subscription logic that does NOT filter by tenant_id (only for I9 org agents).
- Consider using Broadcast instead of Postgres Changes for high-frequency updates (comment typing, field editing). Broadcast does not hit the DB at all.

**Detection:** Monitor Supabase Realtime logs for high message throughput relative to active users. If 2 agents generate 100+ messages/sec in Realtime, you have a fan-out problem.

**Confidence:** HIGH (verified with Supabase official docs on Realtime RLS and Postgres Changes).

---

### Pitfall 2: JWT Claims Stale After Role/Org Change

**What goes wrong:** The `custom_access_token_hook` injects `organization_id` and `user_role` into the JWT at login time. If an admin changes a user's role or organization, the JWT is not updated until the next token refresh (default: 1 hour). During this window, the user retains their old permissions in both middleware routing and RLS policies.

**Why it happens:** JWTs are stateless. Supabase refreshes tokens on expiry, not on profile change. The project already experienced this class of bug with `tenant_id` never being populated in `user_metadata`.

**Consequences:** User retains stale role (e.g., still sees admin routes after demotion). Worse: RLS helper `requesting_org_id()` returns the old org, so queries return wrong tenant's data until token refreshes.

**Prevention:**
- After any role/org change in admin panel, call `supabase.auth.admin.updateUserById()` to invalidate sessions, OR force a `signOut()` on the affected user via Realtime broadcast message.
- Add a `role_updated_at` column to `user_profiles`. On each server action, compare JWT claim timestamp vs `role_updated_at`. If stale, force re-auth.
- Set shorter JWT expiry (15-30 min) if security is critical. Trade-off: more frequent refreshes.

**Detection:** If a user reports seeing data from a different organization or accessing routes they should not, check the `iat` claim in their JWT vs when their profile was last updated.

**Confidence:** HIGH (verified: the project's JWT hook runs at login/refresh only, confirmed by Supabase auth docs).

---

### Pitfall 3: Realtime Presence Not Scoped to Tenant

**What goes wrong:** Supabase Presence channels are identified by channel name. If two agents from different tenants join a channel named `ticket:<ticket_id>`, they see each other's presence (who's typing, who's viewing). Since UUIDs are unique across tenants, this is unlikely to cause data visibility issues, BUT if channel naming uses sequential IDs or predictable patterns, cross-tenant presence leaks occur.

**Why it happens:** Presence channels have no built-in tenant isolation. Channel authorization was only recently added to Supabase Realtime.

**Consequences:** Agent from Tenant A sees "Agent from Tenant B is typing" on a ticket. Privacy violation. In the I9 model (single operator org), this is less risky since I9 agents legitimately access all tenants, but if the system ever expands to multiple operator orgs, this becomes critical.

**Prevention:**
- Name channels with tenant scope: `tenant:<tenant_id>:ticket:<ticket_id>`.
- Enable Realtime Authorization (RLS-based channel access) to verify the user can access the ticket before joining the presence channel.
- For the I9 super-tenant model, I9 agents should join the channel scoped to the ticket's tenant, not their own org.

**Detection:** Check channel names in Realtime subscriptions. If they lack tenant prefix, flag immediately.

**Confidence:** HIGH (Supabase Realtime Authorization docs confirm channels need explicit scoping).

---

### Pitfall 4: SLA Timer Drift with Business Hours and Timezone

**What goes wrong:** The SLA engine stores `sla_response_due_at` and `sla_resolution_due_at` as absolute timestamps calculated at ticket creation. If business hours or timezone configuration changes after the ticket is created, existing tickets retain stale deadlines. Worse: the `sla_paused_at` / `sla_elapsed_paused` mechanism does not account for DST transitions (Brazil has abolished DST but the `America/Sao_Paulo` zone has historical transitions that PostgreSQL applies).

**Why it happens:** SLA deadline is computed once and stored. Business hours logic runs in application code (TypeScript), not in PostgreSQL. The pg_cron breach check runs every 5 minutes using `NOW()` which is UTC, but business hours are in local timezone.

**Consequences:** Tickets show as breached during non-business hours. SLA reports are inaccurate. Customer-facing SLA badges show wrong countdowns.

**Prevention:**
- Store SLA deadlines in UTC but compute them using `AT TIME ZONE` in SQL or a reliable timezone library (date-fns-tz or luxon) in TypeScript.
- When business hours config changes, run a migration function to recalculate all active ticket SLA deadlines.
- The pg_cron `check_sla_breaches()` function should check `sla_paused_at IS NULL` AND verify current time is within business hours before marking breaches. Currently it does not check business hours.
- Add integration tests with edge cases: ticket created Friday 17:30, business hours end 18:00, 4-hour SLA should resolve Monday 13:30.

**Detection:** Compare `sla_response_due_at` against manual calculation for a sample of tickets. If they diverge, the computation is wrong.

**Confidence:** HIGH (verified by reading the project's `sla_engine.sql` and `sla_breach_cron.sql` -- the cron function does NOT check business hours before marking breaches).

---

### Pitfall 5: `category_id NOT NULL` Blocking Ticket Creation

**What goes wrong:** The `tickets` table has `category_id uuid NOT NULL REFERENCES public.categories(id)`. A migration `20260309000002_category_id_nullable.sql` exists to fix this, but if it has not been applied or if the portal ticket creation form does not present categories, ticket creation fails with a foreign key violation.

**Why it happens:** Categories are admin-configured per tenant. New tenants have zero categories. If the system does not seed default categories on tenant creation, no tickets can be created.

**Consequences:** New tenant onboarding is completely broken. Solicitantes cannot create tickets until an admin manually creates categories.

**Prevention:**
- Ensure the `category_id` nullable migration is applied.
- OR seed default categories when creating a new organization (in the admin user creation flow).
- Add a fallback in the ticket creation form: if no categories exist, show a message directing to admin, or allow submission without category.

**Detection:** Test ticket creation as a solicitante in a fresh tenant with zero categories configured.

**Confidence:** HIGH (verified by reading `core_tickets.sql` schema -- `category_id` is `NOT NULL`).

---

## Moderate Pitfalls

---

### Pitfall 6: Optimistic UI Conflicts with Realtime Updates

**What goes wrong:** When using `useOptimistic` for instant UI feedback on ticket actions (status change, assignment), the optimistic state can conflict with a Realtime Postgres Change event arriving milliseconds later. The Realtime event overwrites the optimistic state, causing a visual "flicker" (state jumps to old value then back to new).

**Prevention:**
- Implement a "cooldown" window after optimistic updates: ignore Realtime events for the same field for 2-3 seconds after a local mutation.
- Use a version counter or `updated_at` timestamp to determine if the Realtime event is newer than the optimistic update.
- Alternatively, use Broadcast (not Postgres Changes) for collaboration events and only use Postgres Changes for initial load / reconnect sync.

**Detection:** Rapidly click status changes and watch for flicker. Two agents changing the same field simultaneously should show the last-write-wins result without visual jitter.

**Confidence:** MEDIUM (common pattern documented in React/Next.js optimistic update discussions, verified against Supabase Realtime architecture).

---

### Pitfall 7: RLS Policy Performance Degradation on Ticket Lists

**What goes wrong:** The tickets table has multiple permissive RLS policies (`tickets_select_requester`, `tickets_select_i9`). PostgreSQL evaluates ALL permissive policies with OR logic. The `is_i9_member()` function performs a subquery to `organizations` table on every row evaluation. For a ticket list with 2000+ rows, this means 2000+ subqueries per page load.

**Why it happens:** The project correctly uses `(SELECT public.is_i9_member())` with the subselect optimization (evaluated once per query, not per row). However, if this pattern is accidentally written as `public.is_i9_member()` without the wrapping `SELECT`, PostgreSQL may evaluate it per-row.

**Prevention:**
- Audit ALL RLS policies to ensure helper functions are wrapped in `(SELECT ...)` -- this forces PostgreSQL to treat them as initplan (evaluated once).
- Add explicit `WHERE tenant_id = <current_org>` in application queries even though RLS handles it. This allows the planner to use the `idx_tickets_tenant` index.
- Use `EXPLAIN ANALYZE` on ticket list queries to verify index usage with RLS enabled.
- For the ticket list page supporting 2000+ records with virtualization, paginate at the DB level (LIMIT/OFFSET or cursor-based) rather than fetching all rows.

**Detection:** Slow ticket list page loads (>500ms for 200+ tickets). Run `EXPLAIN ANALYZE` and look for sequential scans on tickets table.

**Confidence:** HIGH (verified: project's RLS policies correctly use `(SELECT ...)` wrapper, but this is fragile and must be maintained in all future policies. Supabase RLS performance docs confirm this pattern).

---

### Pitfall 8: Collaboration Lock Contention ("Take Control" Feature)

**What goes wrong:** The planned "Take Control" collaboration feature where agents can claim editing rights on a ticket field creates a distributed locking problem. Two agents click "Take Control" simultaneously. Without server-side arbitration, both see themselves as the controller.

**Prevention:**
- Do NOT use Presence state alone for lock arbitration. Presence is eventually consistent (not strongly consistent).
- Use a server action or database row-level lock to grant control. Pattern: `UPDATE tickets SET editing_by = auth.uid(), editing_since = now() WHERE id = $1 AND (editing_by IS NULL OR editing_since < now() - interval '2 minutes')`. Return success/failure.
- Broadcast the lock acquisition via Realtime Broadcast (not Presence) for immediate notification.
- Always include a timeout (2 min idle releases lock) to prevent zombie locks from disconnected agents.

**Detection:** Two agents simultaneously clicking "Take Control" should result in exactly one winner. Test with browser dev tools throttling to simulate slow networks.

**Confidence:** MEDIUM (derived from distributed systems principles applied to Supabase Presence limitations documented in official docs).

---

### Pitfall 9: Server Action Serialization Breaking Concurrent Ticket Updates

**What goes wrong:** Next.js server actions in the same page are serialized (they queue, not parallelize). If an agent changes status, then immediately changes priority, the second action waits for the first to complete. With `revalidatePath` in each action, this causes a cascade of re-renders.

**Prevention:**
- Batch related field updates into a single server action call (e.g., `updateTicketFields({ status, priority, assigned_to })` instead of separate actions).
- Use `revalidateTag` instead of `revalidatePath` for more granular cache invalidation.
- For the 4-column layout where sidebar fields are independently editable, debounce changes and batch them (300ms debounce before sending).

**Detection:** Rapid sequential field changes in the ticket sidebar feel sluggish (>1s per change). Network tab shows queued requests.

**Confidence:** MEDIUM (documented Next.js App Router behavior for server action serialization).

---

### Pitfall 10: Internal Comments Visible via Realtime Subscription

**What goes wrong:** The `ticket_comments` RLS policy correctly hides `is_internal = true` comments from solicitantes in SELECT queries. However, if a solicitante subscribes to Postgres Changes on `ticket_comments` filtered by `ticket_id`, the Realtime system evaluates the RLS policy. The current policy uses a subquery with `is_i9_member()` check. If there is any edge case where the Realtime RLS evaluation differs from the query-time evaluation, internal notes could leak.

**Prevention:**
- Verify the RLS policy for `ticket_comments` SELECT works correctly with Realtime by testing: have an agent post an internal note while a solicitante is subscribed to the same ticket's comments channel.
- As a defense-in-depth measure, filter `is_internal` on the client side as well (never render comments where `is_internal === true` if the current user is a solicitante).
- Consider using Broadcast for comment notifications instead of Postgres Changes, where you control exactly what payload is sent.

**Detection:** Log in as a solicitante, subscribe to ticket comments, have an agent post an internal note. The note should NOT appear in the Realtime event for the solicitante.

**Confidence:** MEDIUM (RLS is applied to Realtime per Supabase docs, but the interaction between the `NOT is_internal OR is_i9_member()` clause and Realtime has not been production-tested in this project).

---

## Minor Pitfalls

---

### Pitfall 11: Supabase Realtime Connection Limits on Free/Pro Tier

**What goes wrong:** Supabase Free tier allows 200 concurrent Realtime connections, Pro allows 500 (with $10/1000 overage). Each browser tab opens at least one connection. The 4-column desk layout may open multiple channels (ticket list, ticket detail, presence).

**Prevention:**
- Multiplex channels: use a single Realtime connection with multiple channel subscriptions rather than multiple connections.
- Unsubscribe from channels when navigating away (e.g., leaving ticket detail should unsubscribe from that ticket's presence channel).
- Monitor connection count in Supabase dashboard.

**Detection:** Supabase dashboard shows connection count approaching plan limit. Users report disconnections.

**Confidence:** HIGH (Supabase pricing docs confirm limits).

---

### Pitfall 12: `getTenantId()` N+1 Query Pattern

**What goes wrong:** The `getTenantId()` helper queries `user_profiles` on every server action call. If a page triggers 5 server actions, that is 5 identical queries to `user_profiles`.

**Prevention:**
- Cache the tenant_id in the server action context. Since the JWT already contains `organization_id` (from the access token hook), decode it from the JWT instead of querying the DB. The project already decodes JWT in middleware -- reuse that pattern in server actions.
- The `getTenantId()` function should be a fallback for cases where JWT claims are missing, not the primary path.

**Detection:** Check server action logs for repeated `SELECT organization_id FROM user_profiles WHERE user_id = $1` queries.

**Confidence:** HIGH (verified by reading `src/lib/get-tenant-id.ts` -- it always queries DB instead of reading JWT claim).

---

### Pitfall 13: Missing DELETE Policies Causing Orphan Data

**What goes wrong:** The RLS policies define SELECT, INSERT, UPDATE but no DELETE policies for tickets, comments, and most tables. If the app needs to delete tickets (admin cleanup, GDPR requests), the operation will be silently denied by RLS.

**Prevention:**
- Add DELETE policies for admin role on tickets, comments, and related tables.
- For GDPR/data cleanup, use a SECURITY DEFINER function that bypasses RLS (service role).
- Alternatively, use soft deletes (`deleted_at` column) which only need UPDATE policies.

**Detection:** Admin tries to delete a ticket and gets a silent failure (0 rows affected, no error from Supabase).

**Confidence:** HIGH (verified by reading `core_tickets.sql` -- no DELETE policies exist).

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Desk 4-column layout | Pitfall 6 (optimistic vs realtime flicker) | Implement cooldown window for Realtime events after local mutations |
| Desk 4-column layout | Pitfall 9 (server action serialization) | Batch sidebar field updates into single action |
| Realtime collaboration | Pitfall 1 (cross-tenant Realtime leak) | Scope all channels with tenant_id prefix |
| Realtime collaboration | Pitfall 3 (presence not tenant-scoped) | Use `tenant:<id>:ticket:<id>` channel naming |
| Realtime collaboration | Pitfall 8 (Take Control race condition) | Use DB-level locking, not Presence alone |
| Realtime collaboration | Pitfall 10 (internal comments via Realtime) | Test RLS + Realtime interaction for is_internal |
| Portal tickets | Pitfall 5 (category_id NOT NULL) | Verify nullable migration applied; seed defaults |
| SLA engine | Pitfall 4 (timer drift with business hours) | Fix cron to check business hours; add timezone tests |
| Auth / multi-tenancy | Pitfall 2 (stale JWT after role change) | Force re-auth on role/org updates |
| Performance at scale | Pitfall 7 (RLS performance on ticket lists) | Audit `(SELECT ...)` wrapper; add explicit tenant filter in queries |
| Performance at scale | Pitfall 11 (Realtime connection limits) | Multiplex channels; unsubscribe on navigate |
| Admin panel | Pitfall 13 (no DELETE policies) | Add DELETE RLS policies for admin role |
| All server actions | Pitfall 12 (getTenantId N+1) | Read org_id from JWT claim instead of DB query |

## Sources

- [Supabase Realtime Docs](https://supabase.com/docs/guides/realtime)
- [Supabase Realtime Postgres Changes](https://supabase.com/docs/guides/realtime/postgres-changes)
- [Supabase Realtime Authorization](https://supabase.com/docs/guides/realtime/authorization)
- [Supabase Realtime Limits](https://supabase.com/docs/guides/realtime/limits)
- [Supabase Realtime Pricing](https://supabase.com/docs/guides/realtime/pricing)
- [Supabase RLS Performance Best Practices](https://supabase.com/docs/guides/troubleshooting/rls-performance-and-best-practices-Z5Jjwv)
- [Supabase RLS Performance Discussion #14576](https://github.com/orgs/supabase/discussions/14576)
- [Supabase Realtime RLS Blog Post](https://supabase.com/blog/realtime-row-level-security-in-postgresql)
- [MakerKit: Supabase RLS Best Practices](https://makerkit.dev/blog/tutorials/supabase-rls-best-practices)
- [Next.js App Router Pitfalls (2026)](https://imidef.com/en/2026-02-11-app-router-pitfalls)
- [Zendesk SLA Policy Documentation](https://support.zendesk.com/hc/en-us/articles/4408829459866-Defining-SLA-policies)
- Project source: `supabase/migrations/` (core_tickets, sla_engine, sla_breach_cron, access_token_hook, rls_helpers)
- Project source: `src/lib/get-tenant-id.ts`, `src/middleware.ts`
