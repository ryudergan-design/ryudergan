/**
 * Supabase query functions for the Desk ticket workspace.
 *
 * All queries rely on RLS for tenant scoping -- no manual
 * organization_id filters are needed.
 */

import type { SupabaseClient } from '@supabase/supabase-js'
import type { TicketRow, TicketDetail, TicketQueryParams } from '@/types/agent'

// ---------------------------------------------------------------------------
// Select strings (reusable across queries)
// ---------------------------------------------------------------------------

const TICKET_ROW_SELECT = `
  id, title, status, priority, due_at, created_at, tags,
  sla_resolution_due_at, sla_total_resolution_minutes, sla_paused_at,
  category:categories(name, color),
  organization:organizations(name),
  requester:user_profiles!tickets_requester_id_fkey(full_name, avatar_url),
  assignee:user_profiles!tickets_assigned_to_fkey(full_name, avatar_url)
`

const TICKET_DETAIL_SELECT = `
  id, title, description, status, priority, due_at, created_at, updated_at, tags,
  category_id, requester_id, assigned_to, tenant_id, department_id,
  sistema, empresa,
  sla_resolution_due_at, sla_total_resolution_minutes, sla_paused_at,
  sla_response_due_at, sla_total_response_minutes, sla_first_response_at,
  sla_response_status, sla_resolution_status,
  category:categories(name, color),
  organization:organizations(name),
  requester:user_profiles!tickets_requester_id_fkey(full_name, avatar_url),
  assignee:user_profiles!tickets_assigned_to_fkey(full_name, avatar_url),
  comments:ticket_comments(
    id, ticket_id, author_id, content, is_internal, attachment_paths, created_at,
    author:user_profiles!ticket_comments_author_id_fkey(full_name, avatar_url)
  ),
  history:ticket_history(
    id, ticket_id, actor_id, action, field_name, old_value, new_value, created_at,
    actor:user_profiles!ticket_history_actor_id_fkey(full_name, avatar_url)
  )
`

// ---------------------------------------------------------------------------
// getTickets
// ---------------------------------------------------------------------------

export async function getTickets(
  supabase: SupabaseClient,
  params: TicketQueryParams
): Promise<{ data: TicketRow[]; count: number }> {
  const { page, pageSize, sortBy, sortOrder, filters } = params
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  let query = supabase
    .from('tickets')
    .select(TICKET_ROW_SELECT, { count: 'exact' })

  // Apply filters
  if (filters.status) {
    query = query.eq('status', filters.status)
  }
  if (filters.priority) {
    query = query.eq('priority', filters.priority)
  }
  if (filters.priorities && filters.priorities.length > 0) {
    query = query.in('priority', filters.priorities)
  }
  if (filters.assignedTo !== undefined) {
    if (filters.assignedTo === null) {
      query = query.is('assigned_to', null)
    } else {
      query = query.eq('assigned_to', filters.assignedTo)
    }
  }
  if (filters.pastDue) {
    const now = new Date().toISOString()
    query = query.or(`due_at.lt.${now},sla_resolution_due_at.lt.${now}`)
    // Only include non-closed tickets for past due
    query = query.not('status', 'in', '("resolved","closed")')
  }
  if (filters.search) {
    query = query.ilike('title', `%${filters.search}%`)
  }
  if (filters.category) {
    query = query.eq('category_id', filters.category)
  }
  if (filters.organization) {
    query = query.eq('tenant_id', filters.organization)
  }
  if (filters.departmentId) {
    query = query.eq('department_id', filters.departmentId)
  }

  // Sort and paginate
  query = query
    .order(sortBy, { ascending: sortOrder === 'asc' })
    .range(from, to)

  const { data, count, error } = await query

  if (error) {
    console.error('[ticket-queries] getTickets error:', error.message)
    return { data: [], count: 0 }
  }

  return {
    data: (data ?? []) as unknown as TicketRow[],
    count: count ?? 0,
  }
}

// ---------------------------------------------------------------------------
// getTicketDetail
// ---------------------------------------------------------------------------

export async function getTicketDetail(
  supabase: SupabaseClient,
  ticketId: string
): Promise<TicketDetail | null> {
  const { data, error } = await supabase
    .from('tickets')
    .select(TICKET_DETAIL_SELECT)
    .eq('id', ticketId)
    .single()

  if (error) {
    console.error('[ticket-queries] getTicketDetail error:', error.message)
    return null
  }

  return data as unknown as TicketDetail
}

// ---------------------------------------------------------------------------
// getViewCounts
// ---------------------------------------------------------------------------

export interface ViewCounts {
  total: number
  myTickets: number
  pastDue: number
  highPriority: number
  unassigned: number
}

export async function getViewCounts(
  supabase: SupabaseClient,
  userId: string
): Promise<ViewCounts> {
  const activeStatuses = ['open', 'in_progress', 'awaiting_client']
  const now = new Date().toISOString()

  // Run all count queries in parallel
  const [totalRes, myRes, pastDueRes, highRes, unassignedRes] =
    await Promise.all([
      // total: all open/in_progress/awaiting_client
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', activeStatuses),

      // myTickets: assigned to current user
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .eq('assigned_to', userId)
        .in('status', activeStatuses),

      // pastDue: due_at or sla_resolution_due_at < now (non-closed)
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', activeStatuses)
        .or(`due_at.lt.${now},sla_resolution_due_at.lt.${now}`),

      // highPriority: priority in (high, urgent)
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', activeStatuses)
        .in('priority', ['high', 'urgent']),

      // unassigned: assigned_to is null
      supabase
        .from('tickets')
        .select('id', { count: 'exact', head: true })
        .in('status', activeStatuses)
        .is('assigned_to', null),
    ])

  return {
    total: totalRes.count ?? 0,
    myTickets: myRes.count ?? 0,
    pastDue: pastDueRes.count ?? 0,
    highPriority: highRes.count ?? 0,
    unassigned: unassignedRes.count ?? 0,
  }
}
