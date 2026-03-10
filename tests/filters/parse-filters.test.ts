import { describe, it, expect } from 'vitest'
import {
  parseFiltersFromParams,
  serializeFiltersToParams,
  type ViewFilter,
} from '@/types/views'

describe('parseFiltersFromParams', () => {
  it('parses empty params to empty filter', () => {
    const params = new URLSearchParams()
    const result = parseFiltersFromParams(params)
    expect(result).toEqual({})
  })

  it('parses status comma-separated list', () => {
    const params = new URLSearchParams('status=open,in_progress')
    const result = parseFiltersFromParams(params)
    expect(result.status).toEqual(['open', 'in_progress'])
  })

  it('parses priority comma-separated list', () => {
    const params = new URLSearchParams('priority=high,urgent')
    const result = parseFiltersFromParams(params)
    expect(result.priority).toEqual(['high', 'urgent'])
  })

  it('parses assignedTo comma-separated UUIDs', () => {
    const params = new URLSearchParams('assignedTo=uuid-1,uuid-2')
    const result = parseFiltersFromParams(params)
    expect(result.assignedTo).toEqual(['uuid-1', 'uuid-2'])
  })

  it('parses dateFrom and dateTo', () => {
    const params = new URLSearchParams('dateFrom=2026-01-01&dateTo=2026-12-31')
    const result = parseFiltersFromParams(params)
    expect(result.dateFrom).toBe('2026-01-01')
    expect(result.dateTo).toBe('2026-12-31')
  })

  it('parses search query param', () => {
    const params = new URLSearchParams('search=problema%20com%20email')
    const result = parseFiltersFromParams(params)
    expect(result.search).toBe('problema com email')
  })

  it('parses all params together', () => {
    const params = new URLSearchParams(
      'status=open&priority=high&assignedTo=user1&dateFrom=2026-01-01&dateTo=2026-06-30&search=teste'
    )
    const result = parseFiltersFromParams(params)
    expect(result).toEqual({
      status: ['open'],
      priority: ['high'],
      assignedTo: ['user1'],
      dateFrom: '2026-01-01',
      dateTo: '2026-06-30',
      search: 'teste',
    })
  })
})

describe('serializeFiltersToParams', () => {
  it('serializes empty filter to empty params', () => {
    const params = serializeFiltersToParams({})
    expect(params.toString()).toBe('')
  })

  it('serializes status array to comma-separated param', () => {
    const params = serializeFiltersToParams({ status: ['open', 'in_progress'] })
    expect(params.get('status')).toBe('open,in_progress')
  })

  it('omits empty arrays', () => {
    const params = serializeFiltersToParams({ status: [], priority: [] })
    expect(params.toString()).toBe('')
  })

  it('serializes date range', () => {
    const params = serializeFiltersToParams({
      dateFrom: '2026-01-01',
      dateTo: '2026-12-31',
    })
    expect(params.get('dateFrom')).toBe('2026-01-01')
    expect(params.get('dateTo')).toBe('2026-12-31')
  })

  it('round-trips parse then serialize', () => {
    const original: ViewFilter = {
      status: ['open', 'in_progress'],
      priority: ['high'],
      assignedTo: ['uuid-1', 'uuid-2'],
      dateFrom: '2026-03-01',
      dateTo: '2026-03-31',
      search: 'impressora',
    }
    const params = serializeFiltersToParams(original)
    const parsed = parseFiltersFromParams(params)
    expect(parsed).toEqual(original)
  })
})
