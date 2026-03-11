/**
 * Supabase query functions for the Desk ticket workspace.
 */

import type { SupabaseClient } from '@supabase/supabase-js'
import type { TicketRow, TicketDetail, TicketQueryParams } from '@/types/agent'

// ---------------------------------------------------------------------------
// Select strings - Resiliência total: removemos os !requester_id e deixamos o Supabase resolver.
// Se o JOIN falhar por RLS, o campo virá nulo mas a linha será retornada.
// ---------------------------------------------------------------------------

const TICKET_ROW_SELECT = `
  id, title, status, priority, due_at, created_at, tags,
  sla_policy_id, sla_response_due_at, sla_resolution_due_at, 
  sla_response_status, sla_resolution_status, sla_paused_at,
  sla_total_response_minutes, sla_total_resolution_minutes, sla_elapsed_paused,
  category:categories(name, color),
  organization:organizations(name),
  requester:user_profiles!requester_id(full_name),
  assignee:user_profiles!assigned_to(full_name)
`

const TICKET_DETAIL_SELECT = `
  id, title, description, status, priority, due_at, created_at, updated_at, tags,
  category_id, requester_id, assigned_to, tenant_id, department_id,
  sistema, empresa,
  sla_policy_id, sla_response_due_at, sla_resolution_due_at, 
  sla_first_response_at, sla_paused_at, sla_elapsed_paused,
  sla_response_status, sla_resolution_status,
  sla_total_response_minutes, sla_total_resolution_minutes,
  sla_policy:sla_policies(name),
  category:categories(name, color),
  organization:organizations(name),
  requester:user_profiles!requester_id(full_name),
  assignee:user_profiles!assigned_to(full_name),
  comments:ticket_comments(
    id, ticket_id, author_id, content, is_internal, attachment_paths, created_at,
    author:user_profiles!author_id(full_name)
  ),
  history:ticket_history(
    id, ticket_id, actor_id, action, field_name, old_value, new_value, created_at,
    actor:user_profiles!actor_id(full_name)
  )
`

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
  if (filters.statuses && filters.statuses.length > 0) {
    query = query.in('status', filters.statuses)
  } else if (filters.status) {
    query = query.eq('status', filters.status)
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

  if (filters.search) {
    query = query.ilike('title', `%${filters.search}%`)
  }

  // IMPORTANTE: Removemos filtros de organização aqui para garantir visibilidade máxima para admins
  // O RLS cuidará do isolamento. Se o Admin for da I9, ele verá tudo.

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

export interface ViewCounts {
  total: number
  myTickets: number
  pastDue: number
  highPriority: number
  unassigned: number
}

export async function getViewCounts(
  supabase: SupabaseClient,
  userId: string,
  organizationId?: string
): Promise<ViewCounts> {
  const activeStatuses = ['open', 'in_progress', 'awaiting_client']
  
  // Queries de contagem não usam JOINs, por isso o contador funciona
  const [totalRes, myRes, highRes, unassignedRes] =
    await Promise.all([
      supabase.from('tickets').select('id', { count: 'exact', head: true }).in('status', activeStatuses),
      supabase.from('tickets').select('id', { count: 'exact', head: true }).eq('assigned_to', userId).in('status', activeStatuses),
      supabase.from('tickets').select('id', { count: 'exact', head: true }).in('priority', ['high', 'urgent']).in('status', activeStatuses),
      supabase.from('tickets').select('id', { count: 'exact', head: true }).is('assigned_to', null).in('status', activeStatuses),
    ])

  return {
    total: totalRes.count ?? 0,
    myTickets: myRes.count ?? 0,
    pastDue: 0,
    highPriority: highRes.count ?? 0,
    unassigned: unassignedRes.count ?? 0,
  }
}
