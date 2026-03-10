/**
 * Database types for the multi-tenant support ticket system.
 * These types mirror the Supabase PostgreSQL schema.
 */

export type UserRole = 'solicitante' | 'atendente' | 'admin'

export interface Organization {
  id: string
  name: string
  slug: string
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  user_id: string
  organization_id: string
  role: UserRole | null
  full_name: string
  created_at: string
  updated_at: string
}
