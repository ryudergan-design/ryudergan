import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { createTicket } from '@/lib/actions/portal/tickets'
import { createClient } from '@/lib/supabase/server'
import { createMockSupabaseClient, createMockUser } from '../../../tests/helpers/supabase-mock'

// Mock server client
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

// Mock getTenantId
vi.mock('@/lib/get-tenant-id', () => ({
  getTenantId: vi.fn().mockResolvedValue('tenant-001'),
}))

// Mock next/navigation
vi.mock('next/navigation', () => ({
  redirect: vi.fn((path) => {
    throw new Error(`Redirect to ${path}`)
  }),
}))

const VALID_UUID = '123e4567-e89b-12d3-a456-426614174000'

describe('Portal: Create Ticket (PORT-01)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should fail when user is not authenticated', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null })
    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const formData = new FormData()
    await expect(createTicket(formData)).rejects.toThrow('Redirect to /login')
  })

  it('should fail when user is not a solicitante', async () => {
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

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const formData = new FormData()
    formData.append('title', 'Test Title')
    formData.append('description', 'Test Description which is long enough')
    
    const result = await createTicket(formData)
    expect(result?.error).toContain('Acesso negado')
  })

  it('should create ticket with valid data and solicitante role', async () => {
    const mockSupabase = createMockSupabaseClient()
    const user = createMockUser({ role: 'solicitante' })
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user }, error: null })

    const profileMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { role: 'solicitante' }, error: null })
    }

    const ticketInsertMock = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { id: VALID_UUID }, error: null })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      if (table === 'tickets') return ticketInsertMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const formData = new FormData()
    formData.append('title', 'Printer is on fire')
    formData.append('description', 'Literal flames are coming out of the tray')
    formData.append('category_id', VALID_UUID)

    await expect(createTicket(formData)).rejects.toThrow(`Redirect to /portal/tickets/${VALID_UUID}`)

    expect(ticketInsertMock.insert).toHaveBeenCalledWith(expect.objectContaining({
      title: 'Printer is on fire',
      requester_id: user.id
    }))
  })
})
