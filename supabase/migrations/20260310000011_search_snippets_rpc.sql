-- Migration: Enhanced global search with snippets + update tickets fts to include description
--
-- 1. Updates tickets.fts column to include description with weight B
-- 2. Creates global_search_with_snippets RPC that returns ts_headline snippets

-- ---------------------------------------------------------------------------
-- 1. Update tickets FTS to include description (weight B)
-- ---------------------------------------------------------------------------
-- The existing fts column only indexes title. We need description too.

ALTER TABLE public.tickets DROP COLUMN IF EXISTS fts;

ALTER TABLE public.tickets
ADD COLUMN fts tsvector
GENERATED ALWAYS AS (
  setweight(to_tsvector('portuguese', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('portuguese', coalesce(description, '')), 'B')
) STORED;

-- Recreate the GIN index
CREATE INDEX IF NOT EXISTS tickets_fts ON public.tickets USING gin (fts);

-- ---------------------------------------------------------------------------
-- 2. Global search with snippets RPC
-- ---------------------------------------------------------------------------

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
BEGIN
  tsq := websearch_to_tsquery('portuguese', search_query);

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
    ORDER BY ts_rank(t.fts, tsq) DESC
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
    ORDER BY ts_rank(ka.fts, tsq) DESC
    LIMIT result_limit
  );
END;
$$;
