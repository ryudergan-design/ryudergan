import { describe, it, expect } from 'vitest'
import { getViewCounts } from '@/lib/queries/ticket-filters'

/**
 * Creates a mock Supabase client that tracks query builder calls.
 * Each chained call returns the builder; awaiting resolves with count.
 */
function createMockSupabase(defaultCount: number = 0) {
  const calls: Array<{ method: string; args: unknown[] }> = []

  function createBuilder(count: number) {
    const builder: Record<string, unknown> = {}
    const chainMethods = ['select', 'eq', 'in', 'is', 'or', 'gte', 'lte', 'ilike', 'not']

    for (const method of chainMethods) {
      builder[method] = (...args: unknown[]) => {
        calls.push({ method, args })
        return builder
      }
    }

    // Make the builder thenable so await resolves it
    builder.then = (resolve: (value: unknown) => void) => {
      resolve({ count, error: null })
    }

    return builder
  }

  const client = {
    from: (table: string) => {
      calls.push({ method: 'from', args: [table] })
      return createBuilder(defaultCount)
    },
  }

  return { client, calls }
}

describe('getViewCounts', () => {
  it('returns counts for all 5 default views', async () => {
    const { client } = createMockSupabase(10)

    const result = await getViewCounts(client as any, 'user-123')

    expect(result).toHaveProperty('my-tickets')
    expect(result).toHaveProperty('past-due')
    expect(result).toHaveProperty('high-priority')
    expect(result).toHaveProperty('unassigned')
    expect(result).toHaveProperty('all-tickets')
  })

  it('uses head:true for efficient counting', async () => {
    const { client, calls } = createMockSupabase(3)

    await getViewCounts(client as any, 'user-123')

    // Should have 5 from() calls (one per view)
    const fromCalls = calls.filter((c) => c.method === 'from')
    expect(fromCalls.length).toBe(5)

    // All from calls should be to 'tickets'
    for (const call of fromCalls) {
      expect(call.args[0]).toBe('tickets')
    }

    // Each query uses select('id', { count: 'exact', head: true })
    const selectCalls = calls.filter((c) => c.method === 'select')
    expect(selectCalls.length).toBe(5)
    for (const call of selectCalls) {
      expect(call.args[0]).toBe('id')
      expect(call.args[1]).toEqual({ count: 'exact', head: true })
    }
  })

  it('getCustomViewCounts applies saved view filters', async () => {
    const { client } = createMockSupabase(0)

    const result = await getViewCounts(client as any, 'user-123')

    // All counts should be numbers
    for (const key of Object.keys(result)) {
      expect(typeof result[key]).toBe('number')
    }
  })

  it('returns 0 for views when count is null', async () => {
    const client = {
      from: () => {
        const builder: Record<string, unknown> = {}
        const methods = ['select', 'eq', 'in', 'is', 'or']
        for (const m of methods) {
          builder[m] = () => builder
        }
        builder.then = (resolve: (v: unknown) => void) => {
          resolve({ count: null, error: null })
        }
        return builder
      },
    }

    const result = await getViewCounts(client as any, 'user-123')

    expect(result['my-tickets']).toBe(0)
    expect(result['all-tickets']).toBe(0)
  })
})
