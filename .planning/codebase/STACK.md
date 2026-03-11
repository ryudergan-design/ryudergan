# Technology Stack

**Analysis Date:** 2025-03-10

## Languages

**Primary:**
- TypeScript 5.x - Used throughout the entire codebase for both frontend and backend logic.
- SQL - Used for database migrations and triggers in the `supabase/migrations/` directory.

**Secondary:**
- JavaScript (MJS) - Used for configuration files like `next.config.mjs` and `postcss.config.mjs`.

## Runtime

**Environment:**
- Node.js - Execution environment for Next.js and build tools.

**Package Manager:**
- npm - Package manager used, with `package-lock.json` present.

## Frameworks

**Core:**
- Next.js 14.2.35 - React framework using the App Router for routing and server-side rendering.
- React 18 - UI library for building components.
- Tailwind CSS 3.4.1 - Utility-first CSS framework for styling.

**Testing:**
- Vitest 4.0.18 - Test runner for unit and integration tests.
- React Testing Library - Used for testing React components in `tests/`.

**Build/Dev:**
- PostCSS - CSS transformation tool.
- TypeScript Compiler (tsc) - For type checking.

## Key Dependencies

**Critical:**
- `@supabase/supabase-js` & `@supabase/ssr` - Core integration for database, authentication, and real-time features.
- `zod` - Schema validation for API routes, server actions, and form data.
- `react-hook-form` - Form state management and validation integration.
- `next-safe-action` - Type-safe server actions implementation.

**Infrastructure:**
- `lucide-react` - Icon library.
- `@radix-ui/react-*` - Primitive UI components used as the foundation for the design system.
- `tanstack/react-table` - Headless UI for building complex data tables (tickets, views).
- `tiptap` - Headless rich text editor for ticket comments and knowledge base articles.
- `resend` - Email delivery service integration.
- `recharts` - Charting library for reporting and analytics.

## Configuration

**Environment:**
- Configured via `.env` and `.env.local` files (not tracked in git).
- Key variables include `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `RESEND_API_KEY`.

**Build:**
- `next.config.mjs`: Next.js configuration.
- `tsconfig.json`: TypeScript configuration with path aliases.
- `tailwind.config.ts`: Tailwind CSS theme and plugin configuration.
- `components.json`: Shadcn UI configuration.

## Platform Requirements

**Development:**
- Node.js (Latest LTS recommended)
- Supabase CLI (for local database development and migrations)

**Production:**
- Deployment target: Vercel (optimized for Next.js) or any Node.js compatible hosting with Supabase as the backend.

---

*Stack analysis: 2025-03-10*
