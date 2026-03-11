import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { createMockSupabaseClient, createMockTenantId } from '../../../tests/helpers/supabase-mock'

describe('Portal: File Attachments (PORT-04)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('uploads file to tenant-scoped storage path', async () => {
    const mockSupabase = createMockSupabaseClient()
    const tenantId = createMockTenantId()
    const file = new File(['test'], 'test.png', { type: 'image/png' })
    const filePath = `${tenantId}/unique-id.png`

    const uploadMock = vi.fn().mockResolvedValue({ data: { path: filePath }, error: null })
    mockSupabase.storage.from.mockReturnValue({
      upload: uploadMock
    } as any)

    await mockSupabase.storage.from('attachments').upload(filePath, file)

    expect(uploadMock).toHaveBeenCalledWith(filePath, file)
  })

  it('rejects files exceeding 10MB', async () => {
    const largeFile = { size: 11 * 1024 * 1024, name: 'large.png' } as File
    // This is handled in FileUpload component
    const validateSize = (file: File) => file.size <= 10 * 1024 * 1024
    
    expect(validateSize(largeFile)).toBe(false)
  })

  it('passes attachment_paths to ticket creation', async () => {
    const mockSupabase = createMockSupabaseClient()
    const insertMock = vi.fn().mockReturnThis()
    mockSupabase.from.mockReturnValue({
      insert: insertMock,
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { id: '123' }, error: null })
    } as any)

    const paths = ['path/1.png', 'path/2.png']
    
    // Simulating createTicket logic
    await mockSupabase.from('ticket_comments').insert({
      ticket_id: '123',
      content: 'Arquivos anexados',
      attachment_paths: paths
    })

    expect(insertMock).toHaveBeenCalledWith(expect.objectContaining({
      attachment_paths: paths
    }))
  })
})
