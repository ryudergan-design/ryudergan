-- Migration: KB Source Ticket and Agent Search
-- 
-- 1. Adds source_ticket_id to knowledge_articles
-- 2. Creates agent-specific search RPC that returns drafts

-- 1. Add source_ticket_id column
ALTER TABLE public.knowledge_articles 
ADD COLUMN source_ticket_id uuid REFERENCES public.tickets(id) ON DELETE SET NULL;

-- 2. Index for the new column
CREATE INDEX IF NOT EXISTS knowledge_articles_source_ticket ON public.knowledge_articles(source_ticket_id);

-- 3. Agent Search RPC
CREATE OR REPLACE FUNCTION public.search_knowledge_articles_agent(
  search_query text,
  p_tenant_id uuid,
  p_status text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  title text,
  content text,
  category_id uuid,
  view_count integer,
  status text,
  author_id uuid,
  created_at timestamptz,
  updated_at timestamptz,
  rank real,
  snippet text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ka.id,
    ka.title,
    ka.content,
    ka.category_id,
    ka.view_count,
    ka.status,
    ka.author_id,
    ka.created_at,
    ka.updated_at,
    ts_rank(ka.fts, websearch_to_tsquery('portuguese', search_query)) AS rank,
    ts_headline(
      'portuguese',
      ka.content,
      websearch_to_tsquery('portuguese', search_query),
      'StartSel=<mark>, StopSel=</mark>, MaxWords=35, MinWords=15'
    ) AS snippet
  FROM public.knowledge_articles ka
  WHERE ka.tenant_id = p_tenant_id
    AND (p_status IS NULL OR ka.status = p_status)
    AND ka.fts @@ websearch_to_tsquery('portuguese', search_query)
  ORDER BY rank DESC
  LIMIT 50;
END;
$$;
