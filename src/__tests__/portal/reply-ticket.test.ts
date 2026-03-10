import { describe, it, expect, vi } from 'vitest'
import { createMockSupabaseClient, mockUser, mockTicket } from '../../../tests/helpers/supabase-mock'

describe('Portal: Reply to Ticket (PORT-03)', () => {
  it.todo('inserts comment with is_internal false')
  it.todo('auto-reopens resolved ticket to open status')
  it.todo('rejects reply to closed ticket')
  it.todo('rejects reply if user is not ticket owner')
})
