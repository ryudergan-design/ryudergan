# Coding Conventions

**Analysis Date: 2026-03-10**

## Naming Patterns

**Files:**
- kebab-case for all files: `ticket-actions.ts`, `use-toast.ts`, `button.tsx`.

**Functions:**
- camelCase for logic and hooks: `createTicket`, `useTicketFilters`.

**Variables:**
- camelCase for local variables and constants.

**Types:**
- PascalCase for interfaces and types: `Ticket`, `ViewFilter`.

## Code Style

**Formatting:**
- Prettier/ESLint (Next.js default).
- `tailwind-merge` and `clsx` via `cn` utility in `src/lib/utils.ts`.

**Linting:**
- ESLint with `next/core-web-vitals` and `next/typescript`.
- Strict unused variables rule: `@typescript-eslint/no-unused-vars` (ignoring `_` prefix).

## Import Organization

**Order:**
1. React/Next.js core.
2. External libraries (zod, lucide-react, radix-ui).
3. Internal aliases (`@/lib`, `@/components`).
4. Local relative imports.

**Path Aliases:**
- `@/*` points to `./src/*`.

## Error Handling

**Patterns:**
- Server actions use `next-safe-action`'s `actionClient` with centralized logging and user-friendly error messages in `src/lib/safe-action.ts`.
- Zod schemas are used for input validation at the entry point of actions.

## Module Design

**Exports:**
- Named exports preferred for actions and utilities.
- Default exports common for UI components and Page/Layout files.

---
