/**
 * TypeScript types for the agent workspace domain.
 *
 * Extends the base ticket types from @/types/tickets with
 * agent-specific interfaces for queues, KPIs, and detail views.
 */

import type {
  TicketStatus,
  TicketPriority,
  TicketComment,
  TicketHistoryEntry,
  JoinedUser,
  JoinedCategory,
} from '@/types/tickets'

// Re-export for convenience
export type { TicketStatus, TicketPriority }

// ---------------------------------------------------------------------------
// Queue row (flat, for table display)
// ---------------------------------------------------------------------------

export interface TicketRow {
  id: string
  title: string
  status: TicketStatus
  priority: TicketPriority
  category: JoinedCategory | null
  due_at: string | null
  sla_policy_id: string | null
  sla_response_due_at: string | null
  sla_resolution_due_at: string | null
  sla_total_response_minutes: number | null
  sla_total_resolution_minutes: number | null
  sla_paused_at: string | null
  sla_elapsed_paused: number | null
  sla_response_status: string | null
  sla_resolution_status: string | null
  organization: { name: string } | null
  requester: JoinedUser | null
  assignee: JoinedUser | null
  created_at: string
  tags: string[]
}

// ---------------------------------------------------------------------------
// Detail view (full relations)
// ---------------------------------------------------------------------------

export interface TicketDetail extends TicketRow {
  description: string
  category_id: string
  requester_id: string
  assigned_to: string | null
  tenant_id: string
  department_id: string | null
  updated_at: string
  sistema: string | null
  empresa: string | null
  sla_first_response_at: string | null
  comments: TicketComment[]
  history: TicketHistoryEntry[]
}

// ---------------------------------------------------------------------------
// Query parameters for the queue page
// ---------------------------------------------------------------------------

export interface TicketQueryParams {
  page: number
  pageSize: number
  sortBy: string
  sortOrder: 'asc' | 'desc'
  filters: {
    status?: TicketStatus
    /** Filter by multiple statuses (e.g., active statuses) */
    statuses?: TicketStatus[]
    priority?: TicketPriority
    /** Filter by multiple priorities (e.g., high + urgent) */
    priorities?: TicketPriority[]
    category?: string
    organization?: string
    assignedTo?: string | null
    departmentId?: string
    /** Only return tickets with breached SLA (resolution_due_at < now) */
    pastDue?: boolean
    /** Text search on ticket title */
    search?: string
  }
}

// ---------------------------------------------------------------------------
// KPI summary cards
// ---------------------------------------------------------------------------

export interface QueueKPIs {
  total: number
  open: number
  awaiting: number
  sla_at_risk: number
}

// ---------------------------------------------------------------------------
// Template variable context
// ---------------------------------------------------------------------------

export interface TemplateContext {
  nome_solicitante: string
  ticket_id: string
  titulo_ticket: string
  nome_atendente: string
  departamento: string
}
