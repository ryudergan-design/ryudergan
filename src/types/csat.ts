/**
 * TypeScript types for the CSAT (Customer Satisfaction) domain.
 *
 * Covers rating records, submission input, extended views,
 * and agent summary aggregates.
 */

// ---------------------------------------------------------------------------
// Core entity
// ---------------------------------------------------------------------------

/** Full row type matching the csat_ratings table */
export interface CsatRating {
  id: string
  ticket_id: string
  user_id: string
  tenant_id: string
  rating: number
  comment: string | null
  created_at: string
}

// ---------------------------------------------------------------------------
// Input types
// ---------------------------------------------------------------------------

/** Input for submitting a new CSAT rating (from the UI) */
export interface CsatSubmission {
  ticket_id: string
  rating: number
  comment?: string
}

// ---------------------------------------------------------------------------
// Extended views (for agent/admin screens)
// ---------------------------------------------------------------------------

/** Rating with joined requester and ticket details */
export interface CsatRatingWithDetails extends CsatRating {
  requester_name: string
  ticket_title: string
}

/** Aggregated CSAT summary for a single agent */
export interface CsatAgentSummary {
  agent_id: string
  agent_name: string
  average_rating: number
  total_ratings: number
}
