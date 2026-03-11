import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { updateTicket, assignTicket } from '@/lib/actions/ticket-actions'
import { addComment } from '@/lib/actions/comment-actions'
import { createClient } from '@/lib/supabase/server'
import { createMockSupabaseClient, createMockUser } from '../helpers/supabase-mock'

// Mock das dependências
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

const VALID_UUID = '123e4567-e89b-12d3-a456-426614174000'

describe('Controle de Acesso (RBAC): Ações do Desk', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve bloquear um SOLICITANTE de atualizar um ticket', async () => {
    const mockSupabase = createMockSupabaseClient()
    // Mock usuário com papel de solicitante
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: createMockUser({ role: 'solicitante' }) }, 
      error: null 
    })

    // Mock do perfil retornando solicitante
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

    const result = await updateTicket({ id: VALID_UUID, status: 'resolved' })
    
    expect(result.serverError).toContain('Permissão insuficiente')
  })

  it('deve bloquear um SOLICITANTE de atribuir um ticket', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: createMockUser({ role: 'solicitante' }) }, 
      error: null 
    })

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

    const result = await assignTicket({ ticket_id: VALID_UUID, assigned_to: VALID_UUID })
    
    expect(result.serverError).toContain('Permissão insuficiente')
  })

  it('deve bloquear um SOLICITANTE de criar uma nota interna', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: createMockUser({ role: 'solicitante' }) }, 
      error: null 
    })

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

    const result = await addComment({ 
      ticket_id: VALID_UUID, 
      content: 'Nota secreta', 
      is_internal: true 
    })
    
    expect(result.serverError).toContain('Apenas atendentes podem criar notas internas')
  })

  it('deve permitir que um ATENDENTE atualize um ticket', async () => {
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
      eq: vi.fn().mockResolvedValue({ error: null })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      if (table === 'tickets') return updateMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await updateTicket({ id: VALID_UUID, status: 'in_progress' })
    
    expect(result.data?.success).toBe(true)
  })
})
