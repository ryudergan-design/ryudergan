import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { submitCsatRating } from '@/lib/actions/portal/csat'
import { createClient } from '@/lib/supabase/server'
import { createMockSupabaseClient, createMockUser } from '../../../tests/helpers/supabase-mock'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('@/lib/get-tenant-id', () => ({
  getTenantId: vi.fn().mockResolvedValue('tenant-001'),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

const VALID_UUID = '123e4567-e89b-12d3-a456-426614174000'

describe('Portal: CSAT Rating (PORT-08)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('submits a valid rating', async () => {
    const mockSupabase = createMockSupabaseClient()
    const user = createMockUser({ role: 'solicitante' })
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user }, error: null })

    // Mock for ownership check
    const ticketMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ 
        data: { requester_id: user.id, status: 'resolved' }, 
        error: null 
      })
    }

    // Mock for insert
    const insertMock = {
      insert: vi.fn().mockResolvedValue({ error: null })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'tickets') return ticketMock
      if (table === 'csat_ratings') return insertMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await submitCsatRating({
      ticket_id: VALID_UUID,
      rating: 5,
      comment: 'Ótimo atendimento'
    })

    expect(result.success).toBe(true)
    expect(insertMock.insert).toHaveBeenCalledWith(expect.objectContaining({
      rating: 5,
      ticket_id: VALID_UUID
    }))
  })

  it('rejects duplicate rating (23505)', async () => {
    const mockSupabase = createMockSupabaseClient()
    const user = createMockUser({ id: 'user-1' })
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user }, error: null })

    const ticketMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ 
        data: { requester_id: user.id, status: 'resolved' }, 
        error: null 
      })
    }

    const insertMock = {
      insert: vi.fn().mockResolvedValue({ error: { code: '23505' } })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'tickets') return ticketMock
      if (table === 'csat_ratings') return insertMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await submitCsatRating({
      ticket_id: VALID_UUID,
      rating: 5
    })

    expect(result.error).toContain('já avaliou')
  })

  it('rejects invalid rating (out of range)', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: createMockUser() }, error: null })
    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await submitCsatRating({
      ticket_id: VALID_UUID,
      rating: 6
    })

    expect(result.error).toContain('entre 1 e 5')
  })
})
