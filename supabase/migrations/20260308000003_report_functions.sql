-- Migration: Report aggregate RPC functions
--
-- Creates SECURITY DEFINER PostgreSQL functions for admin reporting:
-- 1. get_report_kpis - KPI aggregates (total, open, avg resolution, SLA %, CSAT)
-- 2. get_ticket_volume - Created/resolved counts grouped by period
-- 3. get_sla_compliance - SLA compliance by period, department, or agent
-- 4. get_agent_ranking - Agent performance ranking
--
-- All functions accept tenant_id explicitly and use SECURITY DEFINER
-- to bypass RLS while ensuring tenant isolation via parameter validation.

-- ---------------------------------------------------------------------------
-- 1. get_report_kpis
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_report_kpis(
  p_tenant_id UUID,
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ
)
RETURNS JSON
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT json_build_object(
    'total_tickets', COUNT(*),
    'open_tickets', COUNT(*) FILTER (
      WHERE t.status IN ('open', 'in_progress', 'awaiting_client')
    ),
    'avg_resolution_minutes', ROUND(
      AVG(
        EXTRACT(EPOCH FROM (t.updated_at - t.created_at)) / 60
      ) FILTER (WHERE t.status IN ('resolved', 'closed'))::NUMERIC,
      1
    ),
    'sla_compliance_pct', ROUND(
      (
        COUNT(*) FILTER (
          WHERE t.sla_resolution_status = 'met'
        )::NUMERIC / NULLIF(
          COUNT(*) FILTER (
            WHERE t.sla_resolution_status IN ('met', 'breached')
          ), 0
        ) * 100
      )::NUMERIC,
      1
    ),
    'avg_csat', (
      SELECT ROUND(AVG(cr.rating)::NUMERIC, 2)
      FROM public.csat_ratings cr
      INNER JOIN public.tickets t2 ON cr.ticket_id = t2.id
      WHERE t2.tenant_id = p_tenant_id
        AND cr.created_at >= p_start_date
        AND cr.created_at < p_end_date
    )
  )
  FROM public.tickets t
  WHERE t.tenant_id = p_tenant_id
    AND t.created_at >= p_start_date
    AND t.created_at < p_end_date;
$$;

-- ---------------------------------------------------------------------------
-- 2. get_ticket_volume
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_ticket_volume(
  p_tenant_id UUID,
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ,
  p_department_id UUID DEFAULT NULL,
  p_category_id UUID DEFAULT NULL,
  p_granularity TEXT DEFAULT 'day'
)
RETURNS TABLE(period TEXT, created BIGINT, resolved BIGINT)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    to_char(date_trunc(p_granularity, t.created_at),
      CASE p_granularity
        WHEN 'month' THEN 'YYYY-MM'
        ELSE 'YYYY-MM-DD'
      END
    ) AS period,
    COUNT(*) AS created,
    COUNT(*) FILTER (
      WHERE t.status IN ('resolved', 'closed')
    ) AS resolved
  FROM public.tickets t
  WHERE t.tenant_id = p_tenant_id
    AND t.created_at >= p_start_date
    AND t.created_at < p_end_date
    AND (p_department_id IS NULL OR t.department_id = p_department_id)
    AND (p_category_id IS NULL OR t.category_id = p_category_id)
  GROUP BY period
  ORDER BY period;
$$;

-- ---------------------------------------------------------------------------
-- 3. get_sla_compliance
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_sla_compliance(
  p_tenant_id UUID,
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ,
  p_group_by TEXT DEFAULT 'period'
)
RETURNS TABLE(
  entity_id TEXT,
  entity_name TEXT,
  total BIGINT,
  within_sla BIGINT,
  compliance_pct NUMERIC
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_group_by = 'department' THEN
    RETURN QUERY
    SELECT
      d.id::TEXT AS entity_id,
      d.name AS entity_name,
      COUNT(*)::BIGINT AS total,
      COUNT(*) FILTER (WHERE t.sla_resolution_status = 'met')::BIGINT AS within_sla,
      ROUND(
        COUNT(*) FILTER (WHERE t.sla_resolution_status = 'met')::NUMERIC
        / NULLIF(COUNT(*)::NUMERIC, 0) * 100,
        1
      ) AS compliance_pct
    FROM public.tickets t
    INNER JOIN public.departments d ON t.department_id = d.id
    WHERE t.tenant_id = p_tenant_id
      AND t.created_at >= p_start_date
      AND t.created_at < p_end_date
      AND t.sla_resolution_status IN ('met', 'breached')
    GROUP BY d.id, d.name
    ORDER BY compliance_pct DESC;

  ELSIF p_group_by = 'agent' THEN
    RETURN QUERY
    SELECT
      up.user_id::TEXT AS entity_id,
      up.full_name AS entity_name,
      COUNT(*)::BIGINT AS total,
      COUNT(*) FILTER (WHERE t.sla_resolution_status = 'met')::BIGINT AS within_sla,
      ROUND(
        COUNT(*) FILTER (WHERE t.sla_resolution_status = 'met')::NUMERIC
        / NULLIF(COUNT(*)::NUMERIC, 0) * 100,
        1
      ) AS compliance_pct
    FROM public.tickets t
    INNER JOIN public.user_profiles up ON t.assigned_to = up.user_id
    WHERE t.tenant_id = p_tenant_id
      AND t.created_at >= p_start_date
      AND t.created_at < p_end_date
      AND t.sla_resolution_status IN ('met', 'breached')
    GROUP BY up.user_id, up.full_name
    ORDER BY compliance_pct DESC;

  ELSE
    -- Default: group by period (day)
    RETURN QUERY
    SELECT
      to_char(date_trunc('day', t.created_at), 'YYYY-MM-DD') AS entity_id,
      to_char(date_trunc('day', t.created_at), 'DD/MM') AS entity_name,
      COUNT(*)::BIGINT AS total,
      COUNT(*) FILTER (WHERE t.sla_resolution_status = 'met')::BIGINT AS within_sla,
      ROUND(
        COUNT(*) FILTER (WHERE t.sla_resolution_status = 'met')::NUMERIC
        / NULLIF(COUNT(*)::NUMERIC, 0) * 100,
        1
      ) AS compliance_pct
    FROM public.tickets t
    WHERE t.tenant_id = p_tenant_id
      AND t.created_at >= p_start_date
      AND t.created_at < p_end_date
      AND t.sla_resolution_status IN ('met', 'breached')
    GROUP BY date_trunc('day', t.created_at)
    ORDER BY entity_id;
  END IF;
END;
$$;

-- ---------------------------------------------------------------------------
-- 4. get_agent_ranking
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_agent_ranking(
  p_tenant_id UUID,
  p_start_date TIMESTAMPTZ,
  p_end_date TIMESTAMPTZ
)
RETURNS TABLE(
  agent_id UUID,
  agent_name TEXT,
  tickets_resolved BIGINT,
  avg_resolution_minutes NUMERIC,
  csat_score NUMERIC
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    up.user_id AS agent_id,
    up.full_name AS agent_name,
    COUNT(t.id) FILTER (
      WHERE t.status IN ('resolved', 'closed')
    ) AS tickets_resolved,
    ROUND(
      AVG(
        EXTRACT(EPOCH FROM (t.updated_at - t.created_at)) / 60
      ) FILTER (WHERE t.status IN ('resolved', 'closed'))::NUMERIC,
      1
    ) AS avg_resolution_minutes,
    ROUND(AVG(cr.rating)::NUMERIC, 2) AS csat_score
  FROM public.user_profiles up
  LEFT JOIN public.tickets t
    ON t.assigned_to = up.user_id
    AND t.tenant_id = p_tenant_id
    AND t.created_at >= p_start_date
    AND t.created_at < p_end_date
  LEFT JOIN public.csat_ratings cr ON cr.ticket_id = t.id
  WHERE up.role = 'atendente'
  GROUP BY up.user_id, up.full_name
  ORDER BY tickets_resolved DESC;
$$;
