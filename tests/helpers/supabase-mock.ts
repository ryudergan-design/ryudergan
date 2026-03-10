import { vi } from 'vitest'
import type { Ticket, TicketComment } from '@/types/tickets'
import type { CsatRating } from '@/types/csat'

/**
 * Creates a mock Supabase client with chainable query methods.
 * All methods use vi.fn() so tests can assert on calls.
 * Terminal methods (.single(), .maybeSingle(), execute via await) return { data, error, count }.
 */
export function createMockSupabaseClient(overrides?: {
  data?: unknown
  error?: unknown
  count?: number | null
}) {
  const defaultResult = {
    data: overrides?.data ?? null,
    error: overrides?.error ?? null,
    count: overrides?.count ?? null,
  }

  const builder: Record<string, ReturnType<typeof vi.fn>> = {}

  // Terminal methods return the result
  const terminalResult = Promise.resolve(defaultResult)

  // Chainable methods return the builder (which is also thenable)
  const chainableMethods = [
    'from',
    'select',
    'insert',
    'update',
    'delete',
    'upsert',
    'eq',
    'neq',
    'in',
    'is',
    'ilike',
    'like',
    'gte',
    'lte',
    'gt',
    'lt',
    'or',
    'not',
    'filter',
    'order',
    'range',
    'limit',
    'match',
    'contains',
    'containedBy',
    'textSearch',
    'csv',
    'returns',
  ] as const

  // Create the chainable builder
  const queryBuilder: Record<string, unknown> = {
    then: (resolve: (value: unknown) => void) => resolve(defaultResult),
  }

  for (const method of chainableMethods) {
    builder[method] = vi.fn().mockReturnValue(queryBuilder)
    queryBuilder[method] = builder[method]
  }

  // Terminal methods
  builder.single = vi.fn().mockResolvedValue(defaultResult)
  queryBuilder.single = builder.single

  builder.maybeSingle = vi.fn().mockResolvedValue(defaultResult)
  queryBuilder.maybeSingle = builder.maybeSingle

  // RPC method
  builder.rpc = vi.fn().mockResolvedValue(defaultResult)
  queryBuilder.rpc = builder.rpc

  // Storage mock
  const storageMock = {
    from: vi.fn().mockReturnValue({
      upload: vi.fn().mockResolvedValue({ data: { path: 'test.png' }, error: null }),
      getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: 'https://example.com/test.png' } }),
      remove: vi.fn().mockResolvedValue({ data: [], error: null }),
    }),
  }

  // Auth mock
  const authMock = {
    getUser: vi.fn().mockResolvedValue({
      data: { user: createMockUser() },
      error: null,
    }),
    getSession: vi.fn().mockResolvedValue({
      data: { session: { access_token: 'mock-token' } },
      error: null,
    }),
  }

  const client = {
    from: builder.from,
    rpc: builder.rpc,
    storage: storageMock,
    auth: authMock,
    // Expose builder for direct assertion access
    _builder: builder,
  }

  return client
}

/**
 * Creates a mock user object matching Supabase auth user shape.
 */
export function createMockUser(overrides?: Partial<{
  id: string
  email: string
  role: string
  organization_id: string
}>) {
  return {
    id: overrides?.id ?? 'user-001',
    email: overrides?.email ?? 'test@example.com',
    app_metadata: {},
    user_metadata: {
      role: overrides?.role ?? 'atendente',
      organization_id: overrides?.organization_id ?? createMockTenantId(),
    },
    aud: 'authenticated',
    created_at: '2026-01-01T00:00:00.000Z',
  }
}

/**
 * Returns a deterministic fake tenant UUID for testing.
 */
export function createMockTenantId(): string {
  return '00000000-0000-0000-0000-000000000001'
}

/**
 * Creates a mock ticket matching the Ticket interface.
 */
export function mockTicket(overrides?: Partial<Ticket>): Ticket {
  return {
    id: overrides?.id ?? 'ticket-001',
    title: overrides?.title ?? 'Problema com impressora',
    description: overrides?.description ?? 'A impressora do segundo andar nao imprime.',
    status: overrides?.status ?? 'open',
    priority: overrides?.priority ?? 'medium',
    category_id: overrides?.category_id ?? 'cat-001',
    requester_id: overrides?.requester_id ?? 'user-001',
    assigned_to: overrides?.assigned_to ?? null,
    tenant_id: overrides?.tenant_id ?? createMockTenantId(),
    created_at: overrides?.created_at ?? '2026-01-15T10:00:00.000Z',
    updated_at: overrides?.updated_at ?? '2026-01-15T10:00:00.000Z',
    category: overrides?.category ?? { name: 'Hardware', color: '#3b82f6' },
    requester: overrides?.requester ?? { full_name: 'Maria Silva', avatar_url: null },
  }
}

/** Alias for createMockUser — convenience export */
export const mockUser = createMockUser
