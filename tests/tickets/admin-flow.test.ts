import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { createTicket, updateTicket } from '@/lib/actions/ticket-actions'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import { createMockSupabaseClient, createMockUser, createMockTenantId } from '../helpers/supabase-mock'

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('@/lib/get-tenant-id', () => ({
  getTenantId: vi.fn(),
}))

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

const VALID_UUID = '123e4567-e89b-12d3-a456-426614174000'

describe('Fluxo Completo de Admin', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('deve permitir que um ADMIN crie e depois atualize um ticket', async () => {
    const mockSupabase = createMockSupabaseClient()
    const adminUser = createMockUser({ role: 'admin' })
    const tenantId = createMockTenantId()

    // 1. Mock para Criação
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: adminUser }, error: null })
    
    // Mock do insert do ticket
    const insertMock = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { id: VALID_UUID }, error: null })
    }

    // Mock do perfil para o ensureAgent (usado no update)
    const profileMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { role: 'admin' }, error: null })
    }

    // Mock do update
    const updateMock = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: null })
    }

    mockSupabase.from.mockImplementation((table) => {
      if (table === 'tickets') return { ...insertMock, ...updateMock }
      if (table === 'user_profiles') return profileMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)
    ;(getTenantId as Mock).mockResolvedValue(tenantId)

    // PASSO 1: CRIAR
    const createResult = await createTicket({
      title: 'Ticket do Admin',
      description: 'Problema crítico',
      priority: 'urgent',
      category_id: VALID_UUID
    })

    expect(createResult.data?.id).toBe(VALID_UUID)
    console.log('✅ Admin criou o ticket com sucesso!')

    // PASSO 2: ATUALIZAR (Ação protegida que testamos antes)
    const updateResult = await updateTicket({
      id: VALID_UUID,
      status: 'in_progress'
    })

    expect(updateResult.data?.success).toBe(true)
    console.log('✅ Admin atualizou o status do ticket com sucesso!')
  })
})
