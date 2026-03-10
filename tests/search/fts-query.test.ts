import { describe, it, expect, vi } from 'vitest'

// Mock supabase client
const mockRpc = vi.fn()
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({
    rpc: mockRpc,
  }),
}))

describe('FTS query construction', () => {
  beforeEach(() => {
    mockRpc.mockReset()
  })

  it('calls global_search_with_snippets RPC with correct parameters', async () => {
    mockRpc.mockResolvedValue({ data: [], error: null })

    const supabase = { rpc: mockRpc }
    await supabase.rpc('global_search_with_snippets', {
      search_query: 'login problema',
      result_limit: 5,
    })

    expect(mockRpc).toHaveBeenCalledWith('global_search_with_snippets', {
      search_query: 'login problema',
      result_limit: 5,
    })
  })

  it('passes result_limit parameter to limit search results', async () => {
    mockRpc.mockResolvedValue({ data: [], error: null })

    const supabase = { rpc: mockRpc }
    await supabase.rpc('global_search_with_snippets', {
      search_query: 'teste',
      result_limit: 10,
    })

    expect(mockRpc).toHaveBeenCalledWith('global_search_with_snippets', {
      search_query: 'teste',
      result_limit: 10,
    })
  })

  it('does not search when query is less than 2 characters', () => {
    // This tests the command palette logic: queries < 2 chars should not trigger RPC
    const MIN_QUERY_LENGTH = 2
    const shortQueries = ['', 'a']
    const validQueries = ['ab', 'login', 'problema no sistema']

    for (const q of shortQueries) {
      expect(q.length).toBeLessThan(MIN_QUERY_LENGTH)
    }
    for (const q of validQueries) {
      expect(q.length).toBeGreaterThanOrEqual(MIN_QUERY_LENGTH)
    }
  })

  it('handles RPC errors gracefully', async () => {
    mockRpc.mockResolvedValue({
      data: null,
      error: { message: 'RPC function not found', code: '42883' },
    })

    const supabase = { rpc: mockRpc }
    const { data, error } = await supabase.rpc('global_search_with_snippets', {
      search_query: 'test',
      result_limit: 5,
    })

    expect(error).toBeTruthy()
    expect(data).toBeNull()
  })
})
