/**
 * TypeScript types for the notification system.
 *
 * Covers notification events, payloads, settings, and email template props.
 * Used across the notification orchestrator (Plan 01), UI components (Plan 02),
 * and admin settings (Plan 03).
 */

// ---------------------------------------------------------------------------
// Event types
// ---------------------------------------------------------------------------

export type NotificationEvent =
  | 'ticket_created'
  | 'ticket_assigned'
  | 'new_comment'
  | 'ticket_resolved'
  | 'sla_at_risk'
  | 'sla_breached'

export const NOTIFICATION_EVENTS: NotificationEvent[] = [
  'ticket_created',
  'ticket_assigned',
  'new_comment',
  'ticket_resolved',
  'sla_at_risk',
  'sla_breached',
]

// ---------------------------------------------------------------------------
// Core entities (match DB columns)
// ---------------------------------------------------------------------------

export interface Notification {
  id: string
  user_id: string
  tenant_id: string
  event_type: NotificationEvent
  ticket_id: string | null
  title: string
  message: string
  read_at: string | null
  created_at: string
}

export interface NotificationSetting {
  id: string
  event_type: NotificationEvent
  role: 'requester' | 'agent'
  email_enabled: boolean
  in_app_enabled: boolean
  created_at: string
  updated_at: string
}

// ---------------------------------------------------------------------------
// Orchestration payload
// ---------------------------------------------------------------------------

export interface NotificationPayload {
  event: NotificationEvent
  ticketId: string
  ticketTitle: string
  actorId: string
  recipientIds: string[]
  metadata?: Record<string, unknown>
}

// ---------------------------------------------------------------------------
// Email template props
// ---------------------------------------------------------------------------

export interface EmailTemplateProps {
  recipientName: string
  ticketTitle: string
  ticketId: string
  appUrl: string
  metadata?: Record<string, unknown>
}
