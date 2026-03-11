import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { createArticle } from '@/lib/actions/knowledge'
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

describe('Knowledge Actions: createArticle', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should fail when user is not authenticated', async () => {
    const mockSupabase = createMockSupabaseClient()
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null })
    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await createArticle({ title: 'Test', content: 'Content' })
    expect(result?.serverError).toBe('Não autenticado')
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

    const result = await createArticle({ title: 'Test', content: 'Content' })
    expect(result?.serverError).toBe('Permissão insuficiente')
  })

  it('should create article when user is an atendente', async () => {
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

    // Insert mock
    const insertMock = {
      insert: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ 
        data: { id: 'art-001', title: 'Test Article' }, 
        error: null 
      })
    }

    mockSupabase.from.mockImplementation((table: string) => {
      if (table === 'user_profiles') return profileMock
      if (table === 'knowledge_articles') return insertMock
      return {} as any
    })

    ;(createClient as Mock).mockResolvedValue(mockSupabase)

    const result = await createArticle({ title: 'Test Article', content: 'Content' })
    expect(result?.data).toBeDefined()
    expect(result?.data?.id).toBe('art-001')
  })
})
