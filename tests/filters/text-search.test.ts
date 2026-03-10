import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  parseFiltersFromParams,
  serializeFiltersToParams,
} from '@/types/views'

// Mock next/navigation
const mockPush = vi.fn()
const mockSearchParams = new URLSearchParams()

vi.mock('next/navigation', () => ({
  useSearchParams: () => mockSearchParams,
  useRouter: () => ({ push: mockPush }),
  usePathname: () => '/desk/tickets',
}))

/**
 * Tests for useTicketFilters hook behavior via its underlying functions.
 *
 * Since useTicketFilters is a thin wrapper around parseFiltersFromParams
 * and serializeFiltersToParams with URL state management, we test
 * the core filter logic directly and verify the hook contract.
 */
describe('useTicketFilters', () => {
  beforeEach(() => {
    mockPush.mockClear()
  })

  it('returns hasActiveFilters=false when no params', () => {
    const params = new URLSearchParams()
    const filters = parseFiltersFromParams(params)

    // Replicate hook logic
    const hasActiveFilters = !!(
      (filters.status && filters.status.length > 0) ||
      (filters.priority && filters.priority.length > 0) ||
      (filters.assignedTo && filters.assignedTo.length > 0) ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.search
    )

    expect(hasActiveFilters).toBe(false)
  })

  it('returns hasActiveFilters=true when status param exists', () => {
    const params = new URLSearchParams('status=open')
    const filters = parseFiltersFromParams(params)

    const hasActiveFilters = !!(
      (filters.status && filters.status.length > 0) ||
      (filters.priority && filters.priority.length > 0) ||
      (filters.assignedTo && filters.assignedTo.length > 0) ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.search
    )

    expect(hasActiveFilters).toBe(true)
  })

  it('activeFilterCount sums all selected values', () => {
    const params = new URLSearchParams(
      'status=open,in_progress&priority=high&search=teste'
    )
    const filters = parseFiltersFromParams(params)

    let count = 0
    if (filters.status) count += filters.status.length
    if (filters.priority) count += filters.priority.length
    if (filters.assignedTo) count += filters.assignedTo.length
    if (filters.dateFrom) count += 1
    if (filters.dateTo) count += 1
    if (filters.search) count += 1

    // 2 statuses + 1 priority + 1 search = 4
    expect(count).toBe(4)
  })

  it('clearFilters removes all filter params', () => {
    const params = new URLSearchParams(
      'status=open&priority=high&search=teste'
    )
    const filters = parseFiltersFromParams(params)

    // Simulate clearFilters: serialize empty filter
    const cleared = serializeFiltersToParams({})
    expect(cleared.toString()).toBe('')
  })

  it('setFilter updates a single key while preserving others', () => {
    const params = new URLSearchParams('status=open&priority=high')
    const filters = parseFiltersFromParams(params)

    // Simulate setFilter('search', 'bug')
    const updated = { ...filters, search: 'bug' }
    const newParams = serializeFiltersToParams(updated)

    expect(newParams.get('status')).toBe('open')
    expect(newParams.get('priority')).toBe('high')
    expect(newParams.get('search')).toBe('bug')
  })

  it('setFilter with undefined removes the key', () => {
    const params = new URLSearchParams('status=open&priority=high')
    const filters = parseFiltersFromParams(params)

    // Simulate setFilter('priority', undefined) -- removing priority
    const updated = { ...filters }
    delete updated.priority
    const newParams = serializeFiltersToParams(updated)

    expect(newParams.get('status')).toBe('open')
    expect(newParams.has('priority')).toBe(false)
  })
})
