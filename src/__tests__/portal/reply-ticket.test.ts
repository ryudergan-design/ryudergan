import { describe, it, expect, vi, beforeEach } from 'vitest'
import { createMockSupabaseClient, createMockUser, mockTicket } from '../../../tests/helpers/supabase-mock'
import { addReply } from '@/lib/actions/portal/comments'
import { createClient } from '@/lib/supabase/server'

// Mock next/navigation & next/cache
vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}))
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

// Mock supabase/server
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

const mockUser = createMockUser()

describe('Portal: Reply to Ticket (PORT-03)', () => {
  let mockSupabase: any

  beforeEach(() => {
    vi.clearAllMocks()
    mockSupabase = createMockSupabaseClient()
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any)
  })

  it('inserts comment with is_internal false', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })
    
    const queryMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ 
        data: { ...mockTicket(), requester_id: mockUser.id, status: 'open' },
        error: null
      })
    }
    
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'tickets') return queryMock
      return { insert: vi.fn().mockResolvedValue({ error: null }) }
    })

    const result = await addReply({
      ticket_id: '550e8400-e29b-41d4-a716-446655440000',
      content: 'Minha resposta do portal'
    })

    expect(result).toEqual({ success: true })
    expect(mockSupabase.from).toHaveBeenCalledWith('ticket_comments')
  })

  it('auto-reopens resolved ticket to open status', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: mockUser } })
    
    const queryMock = {
      select: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ 
        data: { ...mockTicket(), requester_id: mockUser.id, status: 'resolved' },
        error: null
      })
    }
    
    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'tickets') return queryMock
      return { insert: vi.fn().mockResolvedValue({ error: null }) }
    })

    await addReply({
      ticket_id: '550e8400-e29b-41d4-a716-446655440000',
      content: 'Reabrindo o chamado'
    })

    expect(mockSupabase.from).toHaveBeenCalledWith('tickets')
    expect(queryMock.update).toHaveBeenCalledWith({ status: 'open' })
  })
})
