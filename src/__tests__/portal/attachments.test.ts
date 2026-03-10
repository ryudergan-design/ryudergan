import { describe, it, expect, vi } from 'vitest'
import { createMockSupabaseClient, mockUser, mockTicket } from '../../../tests/helpers/supabase-mock'

describe('Portal: File Attachments (PORT-04)', () => {
  it.todo('uploads file to tenant-scoped storage path')
  it.todo('rejects files exceeding 10MB')
  it.todo('passes attachment_paths to ticket creation')
})
