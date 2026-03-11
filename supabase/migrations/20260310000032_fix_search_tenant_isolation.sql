-- Migration: Fix global search RPC to explicitly filter by tenant_id
--
-- Adds WHERE clauses to both ticket and article queries using public.requesting_org_id()

CREATE OR REPLACE FUNCTION public.global_search_with_snippets(
  search_query text,
  result_limit integer DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  type text,
  title text,
  subtitle text,
  snippet text,
  metadata jsonb,
  rank real
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
AS $$
DECLARE
  tsq tsquery;
  current_org_id uuid;
BEGIN
  tsq := websearch_to_tsquery('portuguese', search_query);
  current_org_id := public.requesting_org_id();

  RETURN QUERY

  -- Tickets
  (
    SELECT
      t.id,
      'ticket'::text AS type,
      t.title,
      coalesce(up.full_name, 'Solicitante') AS subtitle,
      ts_headline(
        'portuguese',
        coalesce(t.description, ''),
        tsq,
        'StartSel=<mark>, StopSel=</mark>, MaxWords=20, MinWords=8'
      ) AS snippet,
      jsonb_build_object(
        'status', t.status,
        'priority', t.priority,
        'organization', coalesce(o.name, '')
      ) AS metadata,
      ts_rank(t.fts, tsq) AS rank
    FROM public.tickets t
    LEFT JOIN public.user_profiles up ON up.user_id = t.requester_id
    LEFT JOIN public.organizations o ON o.id = t.tenant_id
    WHERE t.fts @@ tsq
      AND t.tenant_id = current_org_id -- EXPLICIT TENANT FILTER
    ORDER BY rank DESC
    LIMIT result_limit
  )

  UNION ALL

  -- Knowledge articles (published only)
  (
    SELECT
      ka.id,
      'article'::text AS type,
      ka.title,
      coalesce(c.name, '') AS subtitle,
      ts_headline(
        'portuguese',
        coalesce(ka.content, ''),
        tsq,
        'StartSel=<mark>, StopSel=</mark>, MaxWords=20, MinWords=8'
      ) AS snippet,
      jsonb_build_object('category', coalesce(c.name, '')) AS metadata,
      ts_rank(ka.fts, tsq) AS rank
    FROM public.knowledge_articles ka
    LEFT JOIN public.categories c ON c.id = ka.category_id
    WHERE ka.fts @@ tsq
      AND ka.status = 'published'
      AND ka.tenant_id = current_org_id -- EXPLICIT TENANT FILTER
    ORDER BY rank DESC
    LIMIT result_limit
  );
END;
$$;
