import { describe, it, expect, vi, beforeEach } from 'vitest'
import { uploadAttachment } from '@/lib/actions/upload-actions'
import { createMockSupabaseClient, createMockUser, createMockTenantId } from '../helpers/supabase-mock'

// Mock dependencies
vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

vi.mock('@/lib/get-tenant-id', () => ({
  getTenantId: vi.fn(),
}))

import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'

describe('Actions: Upload Attachment (FILE-03)', () => {
  const mockUserObj = createMockUser()
  const mockTenantId = createMockTenantId()
  const validTicketId = '00000000-0000-0000-0000-000000000003'

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Default mock setup
    const mockSupabase = createMockSupabaseClient({
      data: { 
        id: 'att-001', 
        filename: 'test.txt', 
        path: 'path/test.txt',
        size: 100,
        content_type: 'text/plain',
        is_image: false
      },
      error: null
    })
    
    vi.mocked(createClient).mockResolvedValue(mockSupabase as any)
    vi.mocked(getTenantId).mockResolvedValue(mockTenantId)
    
    // Mock user session
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: mockUserObj },
      error: null
    })
  })

  it('should upload a file successfully', async () => {
    // Create mock FormData with a file
    const formData = new FormData()
    const file = new File(['hello'], 'test.txt', { type: 'text/plain' })
    formData.append('file', file)
    formData.append('ticketId', validTicketId)

    const result = await uploadAttachment(formData)

    expect(result.data).toBeDefined()
    expect(vi.mocked(createClient)).toHaveBeenCalled()
  })

  it('should return error if file is missing', async () => {
    const formData = new FormData()
    formData.append('ticketId', validTicketId)

    const result = await uploadAttachment(formData)
    expect(result.error).toBe('Arquivo obrigatorio')
  })

  it('should return error if ticketId is missing', async () => {
    const formData = new FormData()
    const file = new File(['hello'], 'test.txt', { type: 'text/plain' })
    formData.append('file', file)

    const result = await uploadAttachment(formData)
    expect(result.error).toBe('ID do ticket obrigatorio')
  })
})
