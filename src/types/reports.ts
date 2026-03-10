/**
 * TypeScript types for the reporting module.
 *
 * Covers KPI data, volume chart data, SLA compliance, agent ranking,
 * and report filter parameters. Used across Phase 9 admin reports.
 */

// ---------------------------------------------------------------------------
// KPI Data
// ---------------------------------------------------------------------------

export interface KpiData {
  total_tickets: number
  open_tickets: number
  avg_resolution_minutes: number | null
  sla_compliance_pct: number | null
  avg_csat: number | null
}

export interface KpiWithTrend extends KpiData {
  trends: Record<keyof KpiData, number | null>
}

// ---------------------------------------------------------------------------
// Volume Chart Data
// ---------------------------------------------------------------------------

export interface VolumeDataPoint {
  period: string
  label: string
  created: number
  resolved: number
}

// ---------------------------------------------------------------------------
// SLA Compliance
// ---------------------------------------------------------------------------

export interface SlaCompliancePoint {
  period: string
  label: string
  total: number
  within_sla: number
  compliance_pct: number
}

export interface SlaComplianceByEntity {
  entity_id: string
  entity_name: string
  total: number
  within_sla: number
  compliance_pct: number
}

// ---------------------------------------------------------------------------
// Agent Ranking
// ---------------------------------------------------------------------------

export interface AgentRankingRow {
  rank: number
  agent_id: string
  agent_name: string
  tickets_resolved: number
  avg_resolution_minutes: number | null
  csat_score: number | null
}

// ---------------------------------------------------------------------------
// Report Filters
// ---------------------------------------------------------------------------

export interface ReportFilters {
  tenant_id: string
  start_date: string
  end_date: string
  department_id?: string
  category_id?: string
}
