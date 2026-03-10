/**
 * TypeScript types for the administration module.
 *
 * Covers audit logs, automations, system settings, admin users,
 * and quick reply templates. Used across all Phase 7 admin pages.
 */

// ---------------------------------------------------------------------------
// Audit Log
// ---------------------------------------------------------------------------

export interface AuditLogEntry {
  id: string
  actor_id: string
  action: string
  entity_type: string
  entity_id: string
  old_data: Record<string, unknown> | null
  new_data: Record<string, unknown> | null
  created_at: string
  /** Joined from user_profiles */
  actor?: {
    full_name: string
  }
}

// ---------------------------------------------------------------------------
// Automations
// ---------------------------------------------------------------------------

export interface AutomationCondition {
  field: 'priority' | 'category_id' | 'organization_id'
  operator: 'equals' | 'not_equals' | 'in'
  value: string | string[]
}

export interface AutomationAction {
  type: 'assign_department' | 'change_priority' | 'send_email' | 'add_tag'
  params: Record<string, string>
}

export interface AutomationRule {
  id: string
  name: string
  description: string | null
  is_active: boolean
  conditions: AutomationCondition[]
  actions: AutomationAction[]
  created_by: string
  created_at: string
  updated_at: string
}

// ---------------------------------------------------------------------------
// System Settings
// ---------------------------------------------------------------------------

export interface SystemSetting {
  key: string
  value: unknown
  updated_at: string
  updated_by: string | null
}

// ---------------------------------------------------------------------------
// Admin User (for user management views)
// ---------------------------------------------------------------------------

export interface AdminUser {
  user_id: string
  full_name: string
  email: string
  role: 'solicitante' | 'atendente' | 'admin'
  organization_id: string | null
  is_active: boolean
  created_at: string
  updated_at: string
  /** Joined from organizations table */
  organization?: {
    name: string
  } | null
}

// ---------------------------------------------------------------------------
// Quick Reply Templates (admin CRUD for Phase 4 templates)
// ---------------------------------------------------------------------------

export interface QuickReplyTemplate {
  id: string
  title: string
  content: string
  category: string | null
  created_by: string
  created_at: string
  updated_at: string
}
