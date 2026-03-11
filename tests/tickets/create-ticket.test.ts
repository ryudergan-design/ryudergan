import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { createTicket } from '@/lib/actions/ticket-actions'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import { createMockSupabaseClient, createMockUser, createMockTenantId } from '../helpers/supabase-mock'

// Mock absoluto das dependências
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('@/lib/get-tenant-id', () => ({
  getTenantId: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

describe('Actions: Create Ticket (TICK-01)', () => {
  const mockUserObj = createMockUser()
  const mockTenantId = createMockTenantId()
  const validCategoryId = '00000000-0000-0000-0000-000000000002'

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve criar um ticket com sucesso com dados válidos', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockUserObj },
      error: null
    })
    
    const insertMock = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ 
        data: { id: 'new-ticket-uuid' }, 
        error: null 
      })
    }
    
    mockSupabase.from.mockImplementation((table) => {
      if (table === 'tickets') return insertMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)
    ;(getTenantId as Mock).mockResolvedValue(mockTenantId)

    const input = {
      title: 'Teste de Ticket',
      description: 'Descrição do problema',
      priority: 'high' as const,
      category_id: validCategoryId
    }

    const result = await createTicket(input)

    expect(result.data).toBeDefined()
    expect(result.data?.id).toBe('new-ticket-uuid')
  })

  it('deve retornar erro se o usuário não estiver autenticado', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: null }, 
      error: null 
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const input = {
      title: 'Teste',
      description: 'Desc',
      priority: 'low' as const,
      category_id: validCategoryId
    }

    const result = await createTicket(input)
    expect(result.serverError).toBe('Você precisa estar logado para criar um ticket.')
  })

  it('deve retornar erro se o tenant_id estiver faltando', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ 
      data: { user: mockUserObj }, 
      error: null 
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)
    ;(getTenantId as Mock).mockResolvedValue(null)

    const input = {
      title: 'Teste',
      description: 'Desc',
      priority: 'low' as const,
      category_id: validCategoryId
    }

    const result = await createTicket(input)
    expect(result.serverError).toBe('Organização não encontrada. Contate o administrador.')
  })
})
