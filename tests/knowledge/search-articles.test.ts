import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { searchArticles } from '@/lib/actions/knowledge'
import { createClient } from '@/lib/supabase/server'
import { createMockSupabaseClient, createMockUser } from '../helpers/supabase-mock'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('@/lib/get-tenant-id', () => ({
  getTenantId: vi.fn().mockResolvedValue('tenant-001'),
}))

describe('Knowledge Actions: searchArticles', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should call search_knowledge_articles_agent RPC with query', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: createMockUser({ role: 'atendente' }) }, 
      error: null 
    })

    const rpcMock = vi.fn().mockResolvedValue({ 
      data: [{ id: 'art-001', title: 'Test Result', snippet: '...' }], 
      error: null 
    })
    mockSupabase.rpc = rpcMock

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await searchArticles('printer', 'published')
    expect(result).toHaveLength(1)
    expect(rpcMock).toHaveBeenCalledWith('search_knowledge_articles_agent', expect.objectContaining({
      search_query: 'printer',
      p_status: 'published'
    }))
  })
})
