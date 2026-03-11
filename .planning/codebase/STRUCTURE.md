# Codebase Structure

**Analysis Date:** 2026-03-10

## Directory Layout

```
[project-root]/
├── src/                # Source code
│   ├── app/            # Next.js App Router (pages and layouts)
│   ├── components/     # Reusable UI components
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Shared logic (actions, queries, utilities)
│   ├── types/          # TypeScript definitions
│   └── __tests__/      # Automated tests
├── supabase/           # Supabase local environment & migrations
│   └── migrations/     # Database schema and RLS policies
├── public/             # Static assets
└── tests/              # E2E or specialized test suites
```

## Directory Purposes

**src/app/:**
- Purpose: Contains the application's routing and layouts.
- Contains: Pages, layouts, loading/error states.
- Key subdirectories:
  - `(auth)/`: Authentication pages (login, confirm).
  - `(desk)/`: The Agent Desk workspace.
  - `(portal)/`: The Requester Portal.

**src/components/:**
- Purpose: Shared UI components.
- Contains: UI building blocks and feature-specific components.
- Key subdirectories:
  - `ui/`: shadcn/ui base components.
  - `composer/`: Rich-text editor for ticket replies.
  - `search/`: Command palette and search UI.

**src/lib/:**
- Purpose: Core logic and server-side operations.
- Contains: Data access, mutations, and Supabase client configuration.
- Key files:
  - `actions/`: Server Actions for mutations.
  - `queries/`: Functions for fetching data.
  - `supabase/`: Factory functions for the Supabase client.
  - `validations/`: Zod schemas for input validation.

**src/hooks/:**
- Purpose: Encapsulates reusable React logic.
- Contains: Custom hooks for UI state, event handling, and external API syncing.

**supabase/migrations/:**
- Purpose: Database version control.
- Contains: SQL files defining tables, functions, triggers, and RLS policies.

## Key File Locations

**Entry Points:**
- `src/middleware.ts`: Auth and RBAC middleware.
- `src/app/page.tsx`: Redirects users to appropriate entry point based on role.
- `src/app/(desk)/desk/layout.tsx`: Desk shell entry point.

**Configuration:**
- `package.json`: Dependencies and scripts.
- `tailwind.config.ts`: UI styling configuration.
- `next.config.mjs`: Next.js configuration.
- `tsconfig.json`: TypeScript configuration.

**Core Logic:**
- `src/lib/safe-action.ts`: Action client base.
- `src/lib/supabase/server.ts`: Server-side Supabase client factory.

**Testing:**
- `src/__tests__/`: Component and unit tests.
- `tests/`: Integration/E2E tests.

## Naming Conventions

**Files:**
- Components: `kebab-case.tsx` (e.g., `ticket-list.tsx`).
- Actions/Queries: `kebab-case.ts` (e.g., `ticket-actions.ts`).
- Hooks: `use-` prefix (e.g., `use-ticket-selection.ts`).

**Directories:**
- Feature Folders: `kebab-case` (e.g., `(desk)/desk/_components`).
- Private Folders: `_` prefix (e.g., `_components` in app router).

## Where to Add New Code

**New Feature (Desk):**
- UI: Create a page in `src/app/(desk)/desk/[feature]` or add to existing workspace.
- Specific Components: `src/app/(desk)/desk/_components`.
- Shared Components: `src/components/`.
- Queries: `src/lib/queries/[feature].ts`.
- Actions: `src/lib/actions/[feature].ts`.

**New Database Table:**
- Migration: Create a new file in `supabase/migrations/` (e.g., `[timestamp]_new_feature.sql`).
- Types: Update/add types in `src/types/`.

**Utilities:**
- Shared helpers: `src/lib/utils/`.

## Special Directories

**src/app/**/_components/**:**
- Purpose: Components specific to a route or layout, not meant for global reuse.
- Committed: Yes

**supabase/.temp/:**
- Purpose: Local CLI cache.
- Committed: No (ignored by .gitignore)

---

*Structure analysis: 2026-03-10*
