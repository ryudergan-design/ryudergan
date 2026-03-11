import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { updateArticle, deleteArticle, togglePublish } from '@/lib/actions/knowledge'
import { createClient } from '@/lib/supabase/server'
import { createMockSupabaseClient, createMockUser } from '../helpers/supabase-mock'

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

describe('Knowledge Actions: update & delete', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should update article content when user is an atendente', async () => {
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
      eq: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { id: VALID_UUID, title: 'Updated' }, error: null })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      if (table === 'knowledge_articles') return updateMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await updateArticle({ id: VALID_UUID, title: 'Updated' })
    expect(result.data).toBeDefined()
    expect(updateMock.update).toHaveBeenCalledWith(expect.objectContaining({ title: 'Updated' }))
  })

  it('should enforce category requirement when publishing', async () => {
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

    // Article without category
    const selectMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { category_id: null }, error: null })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      if (table === 'knowledge_articles') return selectMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await updateArticle({ id: VALID_UUID, status: 'published' })
    expect(result.serverError).toBe('Categoria obrigatória para publicar o artigo')
  })

  it('should delete article when user is an atendente', async () => {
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

    const deleteMock = {
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: null })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      if (table === 'knowledge_articles') return deleteMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await deleteArticle({ id: VALID_UUID })
    expect(result.data?.success).toBe(true)
    expect(deleteMock.delete).toHaveBeenCalled()
  })
})
