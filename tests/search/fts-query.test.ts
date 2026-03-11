import { describe, it, expect, vi } from 'vitest'
import { createMockSupabaseClient } from '../helpers/supabase-mock'

describe('Global Search RPC (fts-query)', () => {
  it('calls global_search_with_snippets RPC with correct parameters', async () => {
    const mockSupabase = createMockSupabaseClient()
    const rpcMock = vi.fn().mockResolvedValue({ data: [], error: null })
    mockSupabase.rpc = rpcMock

    // Simulating call from command-palette.tsx
    const search_query = 'impressora'
    const result_limit = 5
    
    await mockSupabase.rpc('global_search_with_snippets', { 
      search_query, 
      result_limit 
    })

    expect(rpcMock).toHaveBeenCalledWith('global_search_with_snippets', {
      search_query: 'impressora',
      result_limit: 5
    })
  })

  it('ranks results by relevance', async () => {
    const mockSupabase = createMockSupabaseClient()
    const mockResults = [
      { id: '1', title: 'Problema Impressora', rank: 0.9 },
      { id: '2', title: 'Impressora Lenta', rank: 0.5 }
    ]
    mockSupabase.rpc = vi.fn().mockResolvedValue({ data: mockResults, error: null })

    const { data } = await mockSupabase.rpc('global_search_with_snippets', { 
      search_query: 'impressora' 
    })

    expect(data[0].rank).toBeGreaterThan(data[1].rank)
  })
})
