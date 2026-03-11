import { describe, it, expect, vi, beforeEach } from 'vitest'
import { updateTicket } from '@/lib/actions/ticket-actions'
import { createMockSupabaseClient, createMockUser } from '../helpers/supabase-mock'

// Mock dependencies
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

import { createClient } from '@/lib/supabase/server'

const VALID_UUID = '123e4567-e89b-12d3-a456-426614174000'

describe('Actions: Update Ticket Status (TICK-02)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should update ticket status successfully', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: createMockUser({ role: 'atendente' }) }, 
      error: null 
    })

    // Mock do perfil para o ensureAgent
    const profileMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { role: 'atendente' }, error: null })
    }

    // Mock do update
    const updateMock = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: null })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      if (table === 'tickets') return updateMock
      return {} as any
    })

    vi.mocked(createClient).mockResolvedValue(mockSupabase as any)

    const input = {
      id: VALID_UUID,
      status: 'resolved' as const
    }

    const result = await updateTicket(input)

    expect(result.data).toBeDefined()
    expect(result.data?.success).toBe(true)
  })

  it('should return server error if update fails', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: createMockUser({ role: 'atendente' }) }, 
      error: null 
    })

    const profileMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { role: 'atendente' }, error: null })
    }

    const updateMock = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: { message: 'Database error' } })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      if (table === 'tickets') return updateMock
      return {} as any
    })

    vi.mocked(createClient).mockResolvedValue(mockSupabase as any)

    const input = {
      id: VALID_UUID,
      status: 'closed' as const
    }

    const result = await updateTicket(input)
    expect(result.serverError).toBe('Erro ao atualizar ticket. Tente novamente.')
  })
})
