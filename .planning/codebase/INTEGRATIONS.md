# External Integrations

**Analysis Date:** 2025-03-10

## APIs & External Services

**Transactional Email:**
- Resend - Used for sending notifications, SLA alerts, and auth-related emails.
  - SDK/Client: `resend` (v6.9.3)
  - Auth: `RESEND_API_KEY` (env var)

**Rich Text Management:**
- Tiptap - Headless editor framework for managing rich text content (used in `src/components/composer/`).

## Data Storage

**Databases:**
- Supabase (PostgreSQL) - Primary relational database.
  - Connection: `NEXT_PUBLIC_SUPABASE_URL`
  - Client: `@supabase/supabase-js` and `@supabase/ssr` (SSR-aware)
  - Extensions: `pg_cron` (used for SLA checks), `pg_net` (likely for webhooks, if used).

**File Storage:**
- Supabase Storage - Used for ticket attachments and media.
  - Bucket: `attachments` (configured in `supabase/migrations/20260305000002_attachments_bucket.sql`)

**Caching:**
- Next.js Built-in Cache - Used for server-side queries and component data.
- React Cache - Used for deduplicating queries within a single render cycle.

## Authentication & Identity

**Auth Provider:**
- Supabase Auth - Handles user registration, login (magic links/passwords), and sessions.
  - Implementation: Middleware-based session management (`src/middleware.ts` and `src/lib/supabase/middleware.ts`).
  - Auth Token Hook: Configured via SQL in `supabase/migrations/00004_access_token_hook.sql`.

## Monitoring & Observability

**Error Tracking:**
- Not detected - No Sentry or similar tool identified in dependencies.

**Logs:**
- Standard console logging and Supabase dashboard logs for database operations.

## CI/CD & Deployment

**Hosting:**
- Vercel (recommended) - Optimized for Next.js deployments.

**CI Pipeline:**
- Not detected - No `.github/workflows` or other CI configs found.

## Environment Configuration

**Required env vars:**
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anonymous key for client access.
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key for admin-level operations (e.g., in `src/lib/supabase/service-role.ts`).
- `RESEND_API_KEY`: API key for email delivery via Resend.

**Secrets location:**
- Stored in `.env` and `.env.local` files for local development.
- Managed via hosting platform (e.g., Vercel Secrets) for production.

## Webhooks & Callbacks

**Incoming:**
- Not detected - No explicit webhook receivers found yet.

**Outgoing:**
- Potential use of `pg_net` or database triggers to notify external services (e.g., Resend via SQL functions if configured).

---

*Integration audit: 2025-03-10*
