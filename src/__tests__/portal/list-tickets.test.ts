import { describe, it, expect, vi } from 'vitest'
import { createMockSupabaseClient, mockUser, mockTicket } from '../../../tests/helpers/supabase-mock'

describe('Portal: List Tickets (PORT-02)', () => {
  it.todo('fetches only tickets where requester_id matches current user')
  it.todo('orders tickets by created_at descending')
  it.todo('includes category join in select')
})
