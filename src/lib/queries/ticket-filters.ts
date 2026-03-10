/**
 * Server-side filtered ticket queries using ViewFilter.
 *
 * These functions apply ViewFilter criteria to Supabase query builder,
 * providing the data layer for the filter bar and default view counts.
 */

import type { SupabaseClient } from '@supabase/supabase-js'
import type { TicketRow } from '@/types/agent'
import type { ViewFilter, SavedView } from '@/types/views'

// ---------------------------------------------------------------------------
// Select string (matches ticket-queries.ts TICKET_ROW_SELECT)
// ---------------------------------------------------------------------------

const FILTERED_ROW_SELECT = `
  id, title, status, priority, due_at, created_at, tags,
  sla_resolution_due_at, sla_total_resolution_minutes, sla_paused_at,
  category:categories(name, color),
  organization:organizations(name),
  requester:user_profiles!tickets_requester_id_fkey(full_name, avatar_url),
  assignee:user_profiles!tickets_assigned_to_fkey(full_name, avatar_url)
`

// ---------------------------------------------------------------------------
// getFilteredTickets
// ---------------------------------------------------------------------------

/**
 * Fetch tickets applying a ViewFilter.
 *
 * Builds a Supabase query dynamically based on which filter fields are set.
 * Returns paginated results with exact count.
 */
export async function getFilteredTickets(
  supabase: SupabaseClient,
  filters: ViewFilter,
  page: number = 1,
  pageSize: number = 25,
  sortBy: string = 'created_at',
  sortOrder: 'asc' | 'desc' = 'desc'
): Promise<{ data: TicketRow[]; count: number }> {
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase
    .from('tickets')
    .select(FILTERED_ROW_SELECT, { count: 'exact' })

  // Multi-select status filter
  if (filters.status && filters.status.length > 0) {
    query = query.in('status', filters.status)
  }

  // Multi-select priority filter
  if (filters.priority && filters.priority.length > 0) {
    query = query.in('priority', filters.priority)
  }

  // Assignee filter (multi-select)
  if (filters.assignedTo && filters.assignedTo.length > 0) {
    query = query.in('assigned_to', filters.assignedTo)
  }

  // Date range filter
  if (filters.dateFrom) {
    query = query.gte('created_at', filters.dateFrom)
  }
  if (filters.dateTo) {
    query = query.lte('created_at', filters.dateTo)
  }

  // Text search (ilike on title)
  if (filters.search) {
    query = query.ilike('title', `%${filters.search}%`)
  }

  // Sort and paginate
  query = query
    .order(sortBy, { ascending: sortOrder === 'asc' })
    .range(from, to)

  const { data, count, error } = await query

  if (error) {
    console.error('[ticket-filters] getFilteredTickets error:', error.message)
    return { data: [], count: 0 }
  }

  return {
    data: (data ?? []) as unknown as TicketRow[],
    count: count ?? 0,
  }
}

// ---------------------------------------------------------------------------
// getViewCounts
// ---------------------------------------------------------------------------

/**
 * Get badge counts for all 5 default views.
 *
 * Runs 5 parallel count queries (head-only, no data transferred).
 * Returns `{ [viewId]: number }` keyed by default view ID.
 */
export async function getViewCounts(
  supabase: SupabaseClient,
  userId: string
): Promise<Record<string, number>> {
  const activeStatuses = ['open', 'in_progress', 'awaiting_client']
  const now = new Date().toISOString()

  const [myTickets, pastDue, highPriority, unassigned, allTickets] =
    await Promise.all([
      // my-tickets: assigned to current user, active statuses
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .eq('assigned_to', userId)
        .in('status', activeStatuses),

      // past-due: SLA breached, active statuses
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', activeStatuses)
        .or(`due_at.lt.${now},sla_resolution_due_at.lt.${now}`),

      // high-priority: high or urgent, active statuses
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', activeStatuses)
        .in('priority', ['high', 'urgent']),

      // unassigned: no assignee, active statuses
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', activeStatuses)
        .is('assigned_to', null),

      // all-tickets: all active statuses
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', activeStatuses),
    ])

  return {
    'my-tickets': myTickets.count ?? 0,
    'past-due': pastDue.count ?? 0,
    'high-priority': highPriority.count ?? 0,
    'unassigned': unassigned.count ?? 0,
    'all-tickets': allTickets.count ?? 0,
  }
}

// ---------------------------------------------------------------------------
// getCustomViewCounts
// ---------------------------------------------------------------------------

/**
 * Get badge counts for user-created saved views.
 *
 * Same pattern as getViewCounts but applies each SavedView's filters.
 */
export async function getCustomViewCounts(
  supabase: SupabaseClient,
  views: SavedView[]
): Promise<Record<string, number>> {
  if (views.length === 0) return {}

  const activeStatuses = ['open', 'in_progress', 'awaiting_client']

  const results = await Promise.all(
    views.map(async (view) => {
      let query = supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', activeStatuses)

      const f = view.filters

      if (f.status && f.status.length > 0) {
        query = query.in('status', f.status)
      }
      if (f.priority && f.priority.length > 0) {
        query = query.in('priority', f.priority)
      }
      if (f.assignedTo && f.assignedTo.length > 0) {
        query = query.in('assigned_to', f.assignedTo)
      }
      if (f.dateFrom) {
        query = query.gte('created_at', f.dateFrom)
      }
      if (f.dateTo) {
        query = query.lte('created_at', f.dateTo)
      }
      if (f.search) {
        query = query.ilike('title', `%${f.search}%`)
      }

      const { count } = await query
      return { id: view.id, count: count ?? 0 }
    })
  )

  const counts: Record<string, number> = {}
  for (const r of results) {
    counts[r.id] = r.count
  }
  return counts
}
