# Technology Stack

**Project:** I9 Desk (Helpdesk Multi-tenant)
**Researched:** 2026-03-09

## Current Stack (Already Installed)

These are already in `package.json` and should NOT be replaced:

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 14.2.35 | App Router, SSR, API routes |
| React | ^18 | UI framework |
| TypeScript | ^5 | Type safety |
| @supabase/supabase-js | ^2.98.0 | Database, Auth, Storage, Realtime |
| @supabase/ssr | ^0.9.0 | Server-side Supabase client |
| Tailwind CSS | ^3.4.1 | Styling |
| shadcn/ui (Radix primitives) | various | 52 UI components already installed |
| @tanstack/react-table | ^8.21.3 | Data tables (admin, reports) |
| react-hook-form + zod | ^7.71.2 / ^4.3.6 | Form management + validation |
| next-safe-action | ^8.1.8 | Type-safe server actions |
| recharts | ^2.15.4 | Charts for reports/dashboard |
| react-resizable-panels | ^4.7.1 | Resizable panel layout (4-column desk) |
| react-dropzone | ^15.0.0 | File upload drag-and-drop |
| sonner | ^2.0.7 | Toast notifications |
| next-themes | ^0.4.6 | Light/dark mode toggle |
| date-fns | ^4.1.0 | Date formatting/manipulation |
| resend | ^6.9.3 | Email sending |
| @react-email/components | ^1.0.8 | Email templates |
| cmdk | ^1.1.1 | Command palette (search) |
| lucide-react | ^0.577.0 | Icons |
| use-debounce | ^10.1.0 | Debounced inputs |
| react-markdown + rehype/remark | various | Markdown rendering (KB articles) |
| vaul | ^1.1.2 | Mobile drawer |
| vitest | ^4.0.18 | Testing |

## Libraries to ADD

### 1. Rich Text Editor -- Tiptap (CRITICAL)

The composer (public reply / private comment) needs rich text with toolbar (bold, italic, links, lists, code, image paste). The existing `@uiw/react-md-editor` is a markdown editor -- wrong tool for a helpdesk composer where agents need WYSIWYG, not raw markdown.

| Package | Version | Purpose | Confidence |
|---------|---------|---------|------------|
| `@tiptap/react` | ^3.20 | React bindings for Tiptap editor | HIGH |
| `@tiptap/starter-kit` | ^3.20 | Bundle of essential extensions (bold, italic, lists, etc.) | HIGH |
| `@tiptap/pm` | ^3.20 | ProseMirror dependency | HIGH |
| `@tiptap/extension-placeholder` | ^3.20 | "Type your reply..." placeholder text | HIGH |
| `@tiptap/extension-mention` | ^3.20 | @mention agents in comments | HIGH |
| `@tiptap/extension-image` | ^3.20 | Inline images (paste/drop) | HIGH |
| `@tiptap/extension-link` | ^3.20 | Clickable links in replies | HIGH |
| `@tiptap/extension-highlight` | ^3.20 | Text highlighting | MEDIUM |
| `@tiptap/extension-underline` | ^3.20 | Underline text | MEDIUM |

**Why Tiptap over alternatives:**
- **vs Slate:** Tiptap is higher-level, less boilerplate. Slate requires building everything from scratch.
- **vs Lexical (Meta):** Lexical has a steeper learning curve and less mature extension ecosystem. Tiptap's extension model is plug-and-play.
- **vs Quill:** Legacy architecture, not built for React, harder to customize.
- **vs @uiw/react-md-editor (currently installed):** MD editor is for developers writing markdown. Helpdesk agents need WYSIWYG. Keep `@uiw/react-md-editor` for KB article editing where markdown is appropriate.

**Source:** [Tiptap docs](https://tiptap.dev/docs/editor/getting-started/install/react), [npm @tiptap/react](https://www.npmjs.com/package/@tiptap/react)

### 2. List Virtualization -- @tanstack/react-virtual (CRITICAL)

PROJECT.md specifies: "Listas de tickets devem suportar 2000+ registros com virtualizacao." No virtualization library is currently installed.

| Package | Version | Purpose | Confidence |
|---------|---------|---------|------------|
| `@tanstack/react-virtual` | ^3.13 | Virtualized ticket list for 2000+ items | HIGH |

**Why @tanstack/react-virtual:**
- **vs react-window:** react-window is in maintenance mode. TanStack Virtual is the spiritual successor, actively maintained, headless (no forced markup).
- **vs react-virtuoso:** react-virtuoso is heavier, opinionated about markup. TanStack Virtual is headless -- fits perfectly with existing shadcn/ui components.
- **Already using TanStack:** The project uses `@tanstack/react-table`. Staying in the TanStack ecosystem is consistent.

**Source:** [npm @tanstack/react-virtual](https://www.npmjs.com/package/@tanstack/react-virtual), [TanStack Virtual docs](https://tanstack.com/virtual/latest)

### 3. URL State Management -- nuqs (IMPORTANT)

Ticket list filters (status, priority, assignee, search query) should be URL-persisted so agents can share filtered views and browser back/forward works. Currently no URL state management exists.

| Package | Version | Purpose | Confidence |
|---------|---------|---------|------------|
| `nuqs` | ^2.8 | Type-safe URL search params as React state | HIGH |

**Why nuqs:**
- Used by Supabase, Vercel, Sentry -- battle-tested at scale
- Featured at Next.js Conf 2025 -- first-class Next.js App Router support
- Replaces manual `useSearchParams()` + `useRouter()` boilerplate
- Built-in parsers for common types (string, integer, boolean, date)
- Throttling/debouncing to prevent browser URL update rate-limiting

**Source:** [nuqs.dev](https://nuqs.dev/), [npm nuqs](https://www.npmjs.com/package/nuqs)

### 4. Keyboard Shortcuts -- react-hotkeys-hook (NICE-TO-HAVE)

Helpdesk power users expect keyboard shortcuts (Ctrl+Enter to send, Ctrl+K for search, J/K to navigate tickets). This is a differentiator.

| Package | Version | Purpose | Confidence |
|---------|---------|---------|------------|
| `react-hotkeys-hook` | ^5.2 | Declarative keyboard shortcuts | MEDIUM |

**Why react-hotkeys-hook:**
- Lightweight, hook-based API: `useHotkeys('ctrl+enter', submitReply)`
- Scoping prevents conflicts between editor shortcuts and app shortcuts
- 700+ dependents on npm, actively maintained

**Source:** [npm react-hotkeys-hook](https://www.npmjs.com/package/react-hotkeys-hook)

## Libraries NOT to Add

| Library | Why NOT |
|---------|---------|
| **Socket.io / Pusher** | Supabase Realtime (Channels, Presence, Broadcast) covers all collaboration needs. Adding Socket.io is redundant complexity. Already decided in PROJECT.md. |
| **Redux / Zustand / Jotai** | Server components + server actions + `nuqs` for URL state + React context for local state is sufficient. A helpdesk doesn't need global client state management. |
| **@dnd-kit** | Drag-and-drop is not a core helpdesk feature. Kanban boards are out of scope for v1. If needed later for column reordering, `@dnd-kit/react` (v0.3) is still pre-1.0 -- wait for stability. |
| **SWR / React Query** | Supabase client already handles caching/revalidation. Server components fetch data directly. Adding React Query would create competing data-fetching patterns. |
| **Plate (rich text)** | Plate is built on Slate and adds significant bundle size. Tiptap's extension model is more modular and better documented. |
| **UploadThing** | Already using Supabase Storage + react-dropzone. UploadThing adds an external dependency for no benefit. |
| **Prisma / Drizzle** | Already using Supabase client with RLS. Adding an ORM would bypass RLS policies, breaking multi-tenancy. |
| **next-intl / i18n** | Out of scope for v1 (Portuguese only). |

## Libraries to REMOVE (Consider)

| Library | Reason | When |
|---------|--------|------|
| `@uiw/react-md-editor` | Replace with Tiptap for the composer. Keep ONLY if KB articles need raw markdown editing. If KB also uses Tiptap, remove entirely. | After Tiptap composer is working |

## Supabase Realtime -- No New Libraries Needed

The collaboration features (who's viewing a ticket, who's typing, field-level locking) use **Supabase Realtime** which is already installed via `@supabase/supabase-js`:

- **Presence:** Track who's viewing/editing a ticket (join/leave events)
- **Broadcast:** Send typing indicators, field lock/unlock signals
- **Postgres Changes:** Real-time ticket updates when another agent modifies a ticket
- **Presence Authorization:** RLS-based control over who can join channels (multi-tenant safe)

No additional WebSocket library is needed.

**Source:** [Supabase Realtime docs](https://supabase.com/docs/guides/realtime), [Presence docs](https://supabase.com/docs/guides/realtime/presence)

## Installation Command

```bash
# Rich text editor (composer)
npm install @tiptap/react @tiptap/starter-kit @tiptap/pm @tiptap/extension-placeholder @tiptap/extension-mention @tiptap/extension-image @tiptap/extension-link @tiptap/extension-highlight @tiptap/extension-underline

# List virtualization (2000+ tickets)
npm install @tanstack/react-virtual

# URL state management (filters, views)
npm install nuqs

# Keyboard shortcuts (power user UX)
npm install react-hotkeys-hook
```

## Dev Dependencies -- No Changes Needed

The current dev setup (vitest, testing-library, eslint, typescript) is complete. No additional dev dependencies are required.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Tiptap for composer | HIGH | Industry standard for headless rich text in React. v3 actively maintained. Verified on npm. |
| @tanstack/react-virtual | HIGH | Only viable headless virtualization library. Same ecosystem as react-table already in use. Verified on npm. |
| nuqs for URL state | HIGH | Featured at Next.js Conf 2025. Used by Supabase themselves. Verified on npm. |
| react-hotkeys-hook | MEDIUM | Well-maintained but not strictly required. Could be deferred to later phase. |
| Supabase Realtime (no new lib) | HIGH | Already included in @supabase/supabase-js. Official docs confirm Presence + Broadcast cover collaboration use cases. |
| "Do not add" recommendations | HIGH | Based on project constraints (multi-tenant RLS, existing Supabase stack, scope limits). |

## Sources

- [Tiptap Official Docs](https://tiptap.dev/docs/editor/getting-started/install/react)
- [@tiptap/react on npm](https://www.npmjs.com/package/@tiptap/react) -- v3.20.1
- [@tanstack/react-virtual on npm](https://www.npmjs.com/package/@tanstack/react-virtual) -- v3.13.21
- [TanStack Virtual Docs](https://tanstack.com/virtual/latest)
- [nuqs.dev](https://nuqs.dev/) -- v2.8.9
- [nuqs on npm](https://www.npmjs.com/package/nuqs)
- [react-hotkeys-hook on npm](https://www.npmjs.com/package/react-hotkeys-hook) -- v5.2.4
- [Supabase Realtime Docs](https://supabase.com/docs/guides/realtime)
- [Supabase Presence Docs](https://supabase.com/docs/guides/realtime/presence)
- [Liveblocks: Which rich text editor in 2025](https://liveblocks.io/blog/which-rich-text-editor-framework-should-you-choose-in-2025)
