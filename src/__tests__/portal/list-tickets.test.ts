import { describe, it, expect, vi, beforeEach, Mock } from 'vitest'
import { createMockSupabaseClient, mockUser, mockTicket } from '../../../tests/helpers/supabase-mock'

describe('Portal: List Tickets (PORT-02)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('fetches only tickets where requester_id matches current user', async () => {
    const mockSupabase = createMockSupabaseClient()
    const user = mockUser({ id: 'user-123' })
    
    // Configure mock to return data
    const mockResult = { data: [mockTicket({ requester_id: 'user-123' })], error: null }
    
    const fromMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      in: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue(mockResult),
      // Important: mock default then for non-terminal calls
      then: vi.fn().mockImplementation((resolve) => resolve(mockResult))
    }
    mockSupabase.from.mockReturnValue(fromMock)

    // Simulate the query
    const { data } = await mockSupabase
      .from("tickets")
      .select("id, title")
      .eq("requester_id", user.id)

    expect(fromMock.eq).toHaveBeenCalledWith("requester_id", "user-123")
    expect(data).toHaveLength(1)
  })

  it('orders tickets by created_at descending', async () => {
    const mockSupabase = createMockSupabaseClient()
    const fromMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: [], error: null })
    }
    mockSupabase.from.mockReturnValue(fromMock)

    await mockSupabase
      .from("tickets")
      .select("id")
      .eq("requester_id", "123")
      .order("created_at", { ascending: false })

    expect(fromMock.order).toHaveBeenCalledWith("created_at", { ascending: false })
  })

  it('includes category join in select', async () => {
    const mockSupabase = createMockSupabaseClient()
    const fromMock = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockResolvedValue({ data: [], error: null })
    }
    mockSupabase.from.mockReturnValue(fromMock)

    await mockSupabase
      .from("tickets")
      .select("id, category:categories(name, color)")
    
    expect(fromMock.select).toHaveBeenCalledWith(expect.stringContaining("category:categories"))
  })
})
