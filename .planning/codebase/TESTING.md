# Testing Patterns

**Analysis Date: 2026-03-10**

## Test Framework

**Runner:**
- Vitest 4.0.18
- Config: `vitest.config.ts`

**Assertion Library:**
- Vitest (built-in) + `@testing-library/jest-dom`.

**Run Commands:**
```bash
npm run test              # Run all tests
npm run test:watch        # Watch mode
```

## Test File Organization

**Location:**
- Separate `tests/` directory for integration/functional tests.
- `src/__tests__` for component/unit tests.

**Naming:**
- `*.test.ts` or `*.test.tsx`.

## Test Structure

**Suite Organization:**
```typescript
import { describe, it, expect } from 'vitest'

describe('Feature Name', () => {
  it('should perform specific action', () => {
    // Arrange, Act, Assert
  })
})
```

## Mocking

**Framework:** Vitest `vi`.

**Patterns:**
- Custom mock generator for Supabase: `tests/helpers/supabase-mock.ts`.
- Chainable builder pattern to mock Supabase queries (`from`, `select`, `eq`, etc.).

**What to Mock:**
- Database calls (Supabase client).
- Authentication state (`supabase.auth.getUser`).

## Fixtures and Factories

**Test Data:**
- Factory functions in `tests/helpers/supabase-mock.ts` (e.g., `mockTicket()`, `createMockUser()`).

---
