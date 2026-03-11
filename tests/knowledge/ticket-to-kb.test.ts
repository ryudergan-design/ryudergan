import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { createArticleFromTicket } from '@/lib/actions/knowledge'
import { createClient } from '@/lib/supabase/server'
import { createMockSupabaseClient, createMockUser } from '../helpers/supabase-mock'

// Mock the server client
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

// Mock getTenantId
vi.mock('@/lib/get-tenant-id', () => ({
  getTenantId: vi.fn().mockResolvedValue('tenant-001'),
}))

// Mock next/cache
vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

const VALID_UUID = '123e4567-e89b-12d3-a456-426614174000'

describe('Knowledge Actions: createArticleFromTicket', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should fail when user is a solicitante (requester)', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: createMockUser({ role: 'solicitante' }) }, 
      error: null 
    })
    
    // Mock profile lookup in ensureAgent
    const profileMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { role: 'solicitante' }, error: null })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await createArticleFromTicket({ ticketId: VALID_UUID })
    expect(result?.serverError).toBe('Permissão insuficiente')
  })

  it('should create article from ticket when user is an atendente', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: createMockUser({ role: 'atendente' }) }, 
      error: null 
    })

    // Profile mock
    const profileMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { role: 'atendente' }, error: null })
    }

    // Ticket mock
    const ticketMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ 
        data: { title: 'Broken printer', description: 'Help me', category_id: VALID_UUID }, 
        error: null 
      })
    }

    // Comments mock
    const commentsMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ 
        data: [{ content: 'Try turning it off and on again' }], 
        error: null 
      })
    }

    // Insert mock
    const insertMock = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ 
        data: { id: VALID_UUID }, 
        error: null 
      })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      if (table === 'tickets') return ticketMock
      if (table === 'ticket_comments') return commentsMock
      if (table === 'knowledge_articles') return insertMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await createArticleFromTicket({ ticketId: VALID_UUID })
    expect(result?.data).toBeDefined()
    expect(result?.data?.id).toBe(VALID_UUID)
    expect(insertMock.insert).toHaveBeenCalledWith(expect.objectContaining({
      title: 'KB: Broken printer',
      source_ticket_id: VALID_UUID
    }))
  })
})
