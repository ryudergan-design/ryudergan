-- Migration: Global search RPC function
--
-- Creates a unified search function across tickets, user_profiles, and knowledge_articles.
-- Uses SECURITY INVOKER so RLS policies apply automatically.
-- Returns results with type discriminator for client-side grouping.

CREATE OR REPLACE FUNCTION public.global_search(
  search_query text,
  result_limit integer DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  type text,
  title text,
  subtitle text,
  metadata jsonb,
  rank real
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
AS $$
DECLARE
  tsq_pt tsquery;
  tsq_simple tsquery;
BEGIN
  tsq_pt := websearch_to_tsquery('portuguese', search_query);
  tsq_simple := websearch_to_tsquery('simple', search_query);

  RETURN QUERY

  -- Tickets: search by title (FTS) or exact ID prefix match
  (
    SELECT
      t.id,
      'ticket'::text AS type,
      t.title,
      coalesce(up.full_name, 'Solicitante') AS subtitle,
      jsonb_build_object(
        'status', t.status,
        'priority', t.priority,
        'organization', coalesce(o.name, '')
      ) AS metadata,
      ts_rank(t.fts, tsq_pt) AS rank
    FROM public.tickets t
    LEFT JOIN public.user_profiles up ON up.user_id = t.requester_id
    LEFT JOIN public.organizations o ON o.id = t.tenant_id
    WHERE t.fts @@ tsq_pt
       OR t.id::text ILIKE search_query || '%'
    ORDER BY ts_rank(t.fts, tsq_pt) DESC
    LIMIT result_limit
  )

  UNION ALL

  -- Users: search by name (FTS on user_profiles)
  (
    SELECT
      up.user_id AS id,
      'user'::text AS type,
      up.full_name AS title,
      '' AS subtitle,
      jsonb_build_object('role', coalesce(up.role, '')) AS metadata,
      ts_rank(up.fts, tsq_simple) AS rank
    FROM public.user_profiles up
    WHERE up.fts @@ tsq_simple
    ORDER BY ts_rank(up.fts, tsq_simple) DESC
    LIMIT result_limit
  )

  UNION ALL

  -- KB Articles: search published articles (reuse existing fts column from Phase 8)
  (
    SELECT
      ka.id,
      'article'::text AS type,
      ka.title,
      coalesce(c.name, '') AS subtitle,
      jsonb_build_object('category', coalesce(c.name, '')) AS metadata,
      ts_rank(ka.fts, tsq_pt) AS rank
    FROM public.knowledge_articles ka
    LEFT JOIN public.categories c ON c.id = ka.category_id
    WHERE ka.fts @@ tsq_pt
      AND ka.status = 'published'
    ORDER BY ts_rank(ka.fts, tsq_pt) DESC
    LIMIT result_limit
  );
END;
$$;
