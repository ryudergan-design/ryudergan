/**
 * TypeScript types for the ticket domain.
 *
 * Covers tickets, comments, history, timeline, and attachments.
 * Used across the requester portal (Phase 3) and agent workspace (Phase 4).
 */

// ---------------------------------------------------------------------------
// Status & Priority enums with pt-BR labels
// ---------------------------------------------------------------------------

export const TICKET_STATUSES = [
  { value: "open", label: "Aberto", color: "bg-green-500" },
  { value: "in_progress", label: "Em andamento", color: "bg-blue-500" },
  { value: "awaiting_client", label: "Aguardando cliente", color: "bg-yellow-500" },
  { value: "resolved", label: "Resolvido", color: "bg-purple-500" },
  { value: "closed", label: "Fechado", color: "bg-gray-500" },
] as const

export const TICKET_PRIORITIES = [
  { value: "low", label: "Baixa", color: "bg-slate-400" },
  { value: "medium", label: "Media", color: "bg-blue-400" },
  { value: "high", label: "Alta", color: "bg-orange-500" },
  { value: "urgent", label: "Urgente", color: "bg-red-500" },
] as const

export const TICKET_CATEGORIES = [
  { name: "Suporte Geral", color: "#3b82f6" },
  { name: "Solicitação de Serviço", color: "#10b981" },
] as const

export type TicketStatus = (typeof TICKET_STATUSES)[number]["value"]
export type TicketPriority = (typeof TICKET_PRIORITIES)[number]["value"]

// ---------------------------------------------------------------------------
// Core entities
// ---------------------------------------------------------------------------

/** Joined user fields included in queries */
export interface JoinedUser {
  full_name: string
  avatar_url: string | null
}

/** Joined category fields included in queries */
export interface JoinedCategory {
  name: string
  color: string
}

export interface Ticket {
  id: string
  title: string
  description: string
  status: TicketStatus
  priority: TicketPriority
  category_id: string
  requester_id: string
  assigned_to: string | null
  tenant_id: string
  created_at: string
  updated_at: string
  /** Joined from categories table */
  category: JoinedCategory | null
  /** Joined from user_profiles table */
  requester: JoinedUser | null
}

export interface TicketComment {
  id: string
  ticket_id: string
  author_id: string
  content: string
  is_internal: boolean
  attachment_paths: string[]
  created_at: string
  /** Joined from user_profiles table */
  author: JoinedUser | null
}

export interface TicketHistoryEntry {
  id: string
  ticket_id: string
  actor_id: string
  action: string
  field_name: string | null
  old_value: string | null
  new_value: string | null
  created_at: string
  /** Joined from user_profiles table */
  actor: JoinedUser | null
}

// ---------------------------------------------------------------------------
// Timeline (discriminated union)
// ---------------------------------------------------------------------------

export type TimelineComment = { type: "comment" } & TicketComment
export type TimelineEvent = { type: "event" } & TicketHistoryEntry
export type TimelineEntry = TimelineComment | TimelineEvent

// ---------------------------------------------------------------------------
// Attachments
// ---------------------------------------------------------------------------

export interface AttachmentMeta {
  path: string
  filename: string
  size: number
  mime_type: string
  is_image: boolean
  /** Public URL for accessing the file (set after upload) */
  publicUrl?: string
}

// ---------------------------------------------------------------------------
// Input types
// ---------------------------------------------------------------------------

export interface CreateTicketInput {
  title: string
  description: string
  priority: TicketPriority
  category_id?: string
}

export interface AddCommentInput {
  ticket_id: string
  content: string
  is_internal?: boolean
}
