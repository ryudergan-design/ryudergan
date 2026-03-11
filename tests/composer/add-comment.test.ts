import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createMockSupabaseClient, createMockUser } from '../helpers/supabase-mock'

// Mock dependencies
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

import { createClient } from '@/lib/supabase/server'
import { addComment } from '@/lib/actions/comment-actions'

describe('Actions: Add Comment (COMP-01, COMP-02)', () => {
  const mockUserObj = createMockUser()
  // REAL UUID format
  const validTicketId = '550e8400-e29b-41d4-a716-446655440000'

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Default mock setup
    const mockSupabase = createMockSupabaseClient({
      data: { id: '550e8400-e29b-41d4-a716-446655440001' },
      error: null
    })
    
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any)
    
    // Mock user session
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockUserObj },
      error: null
    })
  })

  it('should add a public comment successfully', async () => {
    const input = {
      ticket_id: validTicketId,
      content: 'Resposta pública',
      is_internal: false
    }

    const result = await addComment(input)
    expect(result.data).toBeDefined()
  })

  it('should return error if user is not authenticated', async () => {
    const mockSupabase = createMockSupabaseClient()
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any)
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: { message: 'Auth error' } as any })

    const input = {
      ticket_id: validTicketId,
      content: 'Teste',
      is_internal: false
    }

    const result = await addComment(input)
    expect(result.serverError).toBe('Voce precisa estar autenticado para comentar')
  })
})
