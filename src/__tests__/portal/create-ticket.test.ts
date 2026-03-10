import { describe, it, expect, vi } from 'vitest'
import { createMockSupabaseClient, mockUser, mockTicket } from '../../../tests/helpers/supabase-mock'

describe('Portal: Create Ticket (PORT-01)', () => {
  it.todo('creates ticket with title, description, and category_id')
  it.todo('hardcodes priority to medium')
  it.todo('returns validation error when title is too short')
  it.todo('redirects to ticket detail after creation')
})
