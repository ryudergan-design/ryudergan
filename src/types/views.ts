/**
 * Type definitions for filter/view infrastructure.
 *
 * ViewFilter is the canonical shape for ticket list filtering.
 * SavedView persists user-created views in the database.
 * DefaultView defines the 5 built-in views shown in the sidebar.
 */

import type { TicketStatus, TicketPriority } from '@/types/tickets'

// ---------------------------------------------------------------------------
// Filter shape
// ---------------------------------------------------------------------------

export interface ViewFilter {
  status?: TicketStatus[]
  priority?: TicketPriority[]
  assignedTo?: string[]
  organization?: string
  dateFrom?: string
  dateTo?: string
  search?: string
}

// ---------------------------------------------------------------------------
// Saved view (persisted in DB)
// ---------------------------------------------------------------------------

export interface SavedView {
  id: string
  user_id: string
  tenant_id: string
  name: string
  filters: ViewFilter
  sort_by: string
  sort_order: 'asc' | 'desc'
  position: number
  created_at: string
  updated_at: string
}

// ---------------------------------------------------------------------------
// Default view (built-in, not persisted)
// ---------------------------------------------------------------------------

export interface DefaultView {
  id: string
  name: string
  icon: string
  filters: ViewFilter
  isDefault: true
}

/**
 * The 5 built-in views available to all agents.
 *
 * Note: `my-tickets` uses a placeholder `assignedTo` of `['__CURRENT_USER__']`.
 * The query layer replaces this with the actual user ID at runtime.
 * `past-due` and `unassigned` use special filter keys handled server-side.
 */
export const DEFAULT_VIEWS: DefaultView[] = [
  {
    id: 'my-tickets',
    name: 'Meus Tickets',
    icon: 'user',
    filters: { assignedTo: ['__CURRENT_USER__'] },
    isDefault: true,
  },
  {
    id: 'past-due',
    name: 'Atrasados',
    icon: 'clock',
    filters: {},
    isDefault: true,
  },
  {
    id: 'high-priority',
    name: 'Alta Prioridade',
    icon: 'alert-triangle',
    filters: { priority: ['high', 'urgent'] },
    isDefault: true,
  },
  {
    id: 'unassigned',
    name: 'Nao Atribuidos',
    icon: 'user-x',
    filters: { assignedTo: [] },
    isDefault: true,
  },
  {
    id: 'all-tickets',
    name: 'Todos',
    icon: 'list',
    filters: {},
    isDefault: true,
  },
]

// ---------------------------------------------------------------------------
// URL param serialization helpers
// ---------------------------------------------------------------------------

/**
 * Parse URL search params into a ViewFilter.
 *
 * Expected param format:
 * - status=open,in_progress  (comma-separated)
 * - priority=high,urgent
 * - assignedTo=uuid1,uuid2
 * - dateFrom=2026-01-01
 * - dateTo=2026-12-31
 * - search=some text
 */
export function parseFiltersFromParams(params: URLSearchParams): ViewFilter {
  const filter: ViewFilter = {}

  const status = params.get('status')
  if (status) {
    filter.status = status.split(',') as TicketStatus[]
  }

  const priority = params.get('priority')
  if (priority) {
    filter.priority = priority.split(',') as TicketPriority[]
  }

  const assignedTo = params.get('assignedTo')
  if (assignedTo) {
    filter.assignedTo = assignedTo.split(',')
  }

  const dateFrom = params.get('dateFrom')
  if (dateFrom) {
    filter.dateFrom = dateFrom
  }

  const dateTo = params.get('dateTo')
  if (dateTo) {
    filter.dateTo = dateTo
  }

  const search = params.get('search')
  if (search) {
    filter.search = search
  }

  return filter
}

/**
 * Serialize a ViewFilter into URL search params.
 *
 * Only sets params for non-empty filter values.
 */
export function serializeFiltersToParams(filters: ViewFilter): URLSearchParams {
  const params = new URLSearchParams()

  if (filters.status && filters.status.length > 0) {
    params.set('status', filters.status.join(','))
  }

  if (filters.priority && filters.priority.length > 0) {
    params.set('priority', filters.priority.join(','))
  }

  if (filters.assignedTo && filters.assignedTo.length > 0) {
    params.set('assignedTo', filters.assignedTo.join(','))
  }

  if (filters.dateFrom) {
    params.set('dateFrom', filters.dateFrom)
  }

  if (filters.dateTo) {
    params.set('dateTo', filters.dateTo)
  }

  if (filters.search) {
    params.set('search', filters.search)
  }

  return params
}
