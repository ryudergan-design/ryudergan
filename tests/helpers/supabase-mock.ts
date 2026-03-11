import { vi } from 'vitest'
import type { Ticket } from '@/types/tickets'

/**
 * Constants for testing
 */
export const MOCK_TENANT_ID = '00000000-0000-0000-0000-000000000001'
export const MOCK_USER_ID = 'user-001'

/**
 * Returns a deterministic fake tenant UUID for testing.
 */
export function createMockTenantId(): string {
  return MOCK_TENANT_ID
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
    id: overrides?.id ?? MOCK_USER_ID,
    email: overrides?.email ?? 'test@example.com',
    app_metadata: {},
    user_metadata: {
      role: overrides?.role ?? 'atendente',
      organization_id: overrides?.organization_id ?? MOCK_TENANT_ID,
    },
    aud: 'authenticated',
    created_at: '2026-01-01T00:00:00.000Z',
  }
}

/**
 * Creates a mock Supabase client with chainable query methods.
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

  const builder: Record<string, any> = {}

  const chainableMethods = [
    'from', 'select', 'insert', 'update', 'delete', 'upsert',
    'eq', 'neq', 'in', 'is', 'ilike', 'like', 'gte', 'lte', 'gt', 'lt',
    'or', 'not', 'filter', 'order', 'range', 'limit', 'match',
    'contains', 'containedBy', 'textSearch', 'csv', 'returns',
  ] as const

  const queryBuilder: any = {
    then: (resolve: (value: unknown) => void) => resolve(defaultResult),
  }

  for (const method of chainableMethods) {
    builder[method] = vi.fn().mockReturnValue(queryBuilder)
    queryBuilder[method] = builder[method]
  }

  builder.single = vi.fn().mockResolvedValue(defaultResult)
  queryBuilder.single = builder.single

  builder.maybeSingle = vi.fn().mockResolvedValue(defaultResult)
  queryBuilder.maybeSingle = builder.maybeSingle

  builder.rpc = vi.fn().mockResolvedValue(defaultResult)

  const storageMock = {
    from: vi.fn().mockReturnValue({
      upload: vi.fn().mockResolvedValue({ data: { path: 'test.png' }, error: null }),
      getPublicUrl: vi.fn().mockReturnValue({ data: { publicUrl: 'https://example.com/test.png' } }),
      remove: vi.fn().mockResolvedValue({ data: [], error: null }),
      list: vi.fn().mockResolvedValue({ data: [], error: null }),
    }),
  }

  const authMock: any = {
    getUser: vi.fn().mockResolvedValue({
      data: { user: createMockUser() },
      error: null,
    }),
    getSession: vi.fn().mockResolvedValue({
      data: { session: { access_token: 'mock-token' } },
      error: null,
    }),
    admin: {
      createUser: vi.fn().mockResolvedValue({ data: { user: { id: 'new-user-id' } }, error: null }),
      inviteUserByEmail: vi.fn().mockResolvedValue({ data: { user: { id: 'invited-user-id' } }, error: null }),
      listUsers: vi.fn().mockResolvedValue({ data: { users: [] }, error: null }),
      updateUserById: vi.fn().mockResolvedValue({ data: { user: {} }, error: null }),
      deleteUser: vi.fn().mockResolvedValue({ data: {}, error: null }),
    }
  }

  return {
    from: builder.from,
    rpc: builder.rpc,
    storage: storageMock,
    auth: authMock,
    _builder: builder,
  }
}

/**
 * Mock helper for getTenantId
 */
export const mockGetTenantId = vi.fn().mockResolvedValue(MOCK_TENANT_ID)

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
    tenant_id: overrides?.tenant_id ?? MOCK_TENANT_ID,
    created_at: overrides?.created_at ?? '2026-01-15T10:00:00.000Z',
    updated_at: overrides?.updated_at ?? '2026-01-15T10:00:00.000Z',
    category: overrides?.category ?? { name: 'Hardware', color: '#3b82f6' },
    requester: overrides?.requester ?? { full_name: 'Maria Silva', avatar_url: null },
  }
}

export const mockUser = createMockUser
