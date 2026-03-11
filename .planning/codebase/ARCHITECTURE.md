# Architecture

**Analysis Date:** 2026-03-10

## Pattern Overview

**Overall:** Next.js App Router with Supabase (SSR) and Server Actions.

**Key Characteristics:**
- **Hybrid Rendering:** Server-side data fetching for layouts/initial page load; client-side state for complex workspace interactions (e.g., DeskShell).
- **Tenant Isolation via RLS:** Security and multi-tenancy are enforced at the database level using Supabase Row Level Security (RLS).
- **Type-Safe Server Actions:** Uses `next-safe-action` for validated, type-safe communication between client and server.

## Layers

**UI Layer (Client/Server Components):**
- Purpose: Renders the interface and handles user interactions.
- Location: `src/app` and `src/components`
- Contains: React components, hooks, and local UI state.
- Depends on: `src/lib/actions`, `src/lib/queries`, `src/hooks`, `src/components/ui`
- Used by: End users.

**Action Layer (Server Actions):**
- Purpose: Handles data mutations and side effects (e.g., creating tickets, uploading files).
- Location: `src/lib/actions`
- Contains: 'use server' functions wrapped with `actionClient`.
- Depends on: `src/lib/supabase/server.ts`, `src/lib/safe-action.ts`, `src/lib/validations`
- Used by: Client components in the UI layer.

**Query Layer (Data Access):**
- Purpose: Fetches data from Supabase for both Server Components and Actions.
- Location: `src/lib/queries`
- Contains: Pure functions that take a `SupabaseClient` and return typed data.
- Depends on: `src/types`, `@supabase/supabase-js`
- Used by: Server layouts/pages and Server Actions.

**Persistence/Security Layer (Supabase/PostgreSQL):**
- Purpose: Stores data and enforces access control.
- Location: `supabase/migrations`
- Contains: SQL table definitions, RLS policies, and triggers.
- Depends on: PostgreSQL
- Used by: Action and Query layers.

## Data Flow

**Read Flow (e.g., Ticket List):**

1. Server Component (e.g., `DeskLayout`) calls `createClient()` to get a Supabase session.
2. It invokes a query function (e.g., `getTickets`) from `src/lib/queries`.
3. The query is sent to Supabase; RLS policies automatically filter data based on the user's `tenant_id` and role.
4. Typed results are returned to the Server Component and passed to Client Components for rendering.

**Write Flow (e.g., Create Ticket):**

1. Client Component (e.g., `CreateTicketModal`) invokes a Server Action (e.g., `createTicket`).
2. `next-safe-action` validates input against a Zod schema in `src/lib/validations`.
3. Action gets a server-side Supabase client and performs the `insert`.
4. On success, `revalidatePath` is called to refresh the Next.js cache.
5. The UI updates automatically via Next.js's data fetching model.

**State Management:**
- **Server State:** Managed by Next.js cache and revalidation.
- **Client State:** Managed by React `useState` and custom hooks (e.g., `useTicketFilters`) for UI-only state (e.g., selection, panel sizes).
- **Navigation State:** Managed via URL parameters (notably for filters and views).

## Key Abstractions

**`actionClient`:**
- Purpose: Base client for all server actions providing consistent error handling.
- Examples: `src/lib/safe-action.ts`
- Pattern: Wrapper/Middleware pattern for server functions.

**`createClient`:**
- Purpose: Standard factory for Supabase clients (Server vs Client vs Middleware).
- Examples: `src/lib/supabase/server.ts`, `src/lib/supabase/client.ts`
- Pattern: Factory pattern.

**`use-ticket-selection` / `use-ticket-filters`:**
- Purpose: Encapsulates complex workspace state logic.
- Examples: `src/hooks/use-ticket-selection.ts`
- Pattern: Custom Hook pattern.

## Entry Points

**`src/middleware.ts`:**
- Location: `src/middleware.ts`
- Triggers: Every request (except static assets).
- Responsibilities: Session refresh, authentication checks, and RBAC-based redirects.

**Root Layout:**
- Location: `src/app/layout.tsx`
- Triggers: Initial app load.
- Responsibilities: Global providers (Theme, Toasts) and fonts.

**Desk Shell:**
- Location: `src/app/(desk)/desk/layout.tsx`
- Triggers: Accessing `/desk/*` routes.
- Responsibilities: Verifying agent authentication and initializing the `DeskShell`.

## Error Handling

**Strategy:** Fail-safe server-side, user-friendly client-side.

**Patterns:**
- **Safe Actions:** `actionClient` catches server errors and returns a safe error message to the client.
- **Zod Validation:** Input errors are caught before reaching the database.
- **Try/Catch in Middleware:** Prevents session refresh failures from breaking the app.

## Cross-Cutting Concerns

**Logging:** Server-side console logging for errors in Actions and Queries.
**Validation:** Zod schemas in `src/lib/validations` used by both Client (forms) and Server (actions).
**Authentication:** Managed via Supabase Auth cookies and Next.js Middleware.
**Tenant Isolation:** Handled transparently by RLS policies using `auth.uid()` and custom SQL helpers.

---

*Architecture analysis: 2026-03-10*
