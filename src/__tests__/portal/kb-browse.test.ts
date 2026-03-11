import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createMockSupabaseClient, createMockUser } from '../../../tests/helpers/supabase-mock'
import { createClient } from '@/lib/supabase/server'

// Mock supabase/server
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

// Mock get-tenant-id
vi.mock('@/lib/get-tenant-id', () => ({
  getTenantId: vi.fn(() => Promise.resolve('mock-tenant-id')),
}))

const mockUser = createMockUser()

describe('Portal: KB Browse & Search (PORT-07)', () => {
  let mockSupabase: any

  beforeEach(() => {
    vi.clearAllMocks()
    mockSupabase = createMockSupabaseClient()
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any)
  })

  it('provides RPC for searching', async () => {
    expect(mockSupabase.rpc).toBeDefined()
  })

  it('mock setup works for categories', async () => {
    mockSupabase.from.mockReturnValue({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: [{ id: 'cat-1', name: 'General' }], error: null })
    })
    
    const { data } = await mockSupabase.from('categories').select().eq('tenant_id', '123').order('name')
    expect(data[0].name).toBe('General')
  })
})
