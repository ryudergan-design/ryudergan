import { describe, it, expect, vi } from 'vitest'
import { getTickets } from '@/lib/queries/ticket-queries'
import { createMockSupabaseClient } from '../helpers/supabase-mock'

describe('Integração de Categorias (Frontend)', () => {
  it('deve retornar o nome e a cor da categoria ao listar tickets', async () => {
    const mockSupabase = createMockSupabaseClient()
    
    // Simular o que o banco retorna agora após a manutenção
    const mockData = [
      {
        id: '33e354a5-5e03-4667-a4a0-c40c818a8dc4',
        title: 'Criação de Site',
        status: 'open',
        priority: 'medium',
        category: { name: 'Solicitação de Serviço', color: '#10b981' },
        organization: { name: 'I9' },
        requester: { full_name: 'Admin I9', avatar_url: null }
      }
    ]

    mockSupabase.from().select().then.mockImplementation((resolve) => {
      resolve({ data: mockData, count: 1, error: null })
    })

    const params = {
      page: 1,
      pageSize: 50,
      sortBy: 'created_at',
      sortOrder: 'desc' as const,
      filters: {}
    }

    const { data } = await getTickets(mockSupabase as any, params)

    expect(data[0].category).toBeDefined()
    expect(data[0].category?.name).toBe('Solicitação de Serviço')
    expect(data[0].category?.color).toBe('#10b981')
    console.log('✅ Frontend reconhece a categoria vinculada!')
  })
})
