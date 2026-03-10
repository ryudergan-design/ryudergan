-- Migration: Knowledge Base Articles
--
-- Creates:
-- 1. knowledge_articles table with FTS generated column
-- 2. GIN index for full-text search
-- 3. RLS policies (requesters: published only; agents/admins: all)
-- 4. search_knowledge_articles RPC with ranking and snippets
-- 5. increment_article_views RPC for atomic view counting
-- 6. updated_at trigger

-- ---------------------------------------------------------------------------
-- 1. knowledge_articles table
-- ---------------------------------------------------------------------------

CREATE TABLE public.knowledge_articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  category_id uuid REFERENCES public.categories(id),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  view_count integer NOT NULL DEFAULT 0,
  author_id uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- 2. Full-text search column (Portuguese)
-- ---------------------------------------------------------------------------

ALTER TABLE public.knowledge_articles
ADD COLUMN fts tsvector
GENERATED ALWAYS AS (
  setweight(to_tsvector('portuguese', coalesce(title, '')), 'A') ||
  setweight(to_tsvector('portuguese', coalesce(content, '')), 'B')
) STORED;

-- ---------------------------------------------------------------------------
-- 3. Indexes
-- ---------------------------------------------------------------------------

CREATE INDEX knowledge_articles_fts ON public.knowledge_articles USING gin (fts);
CREATE INDEX knowledge_articles_tenant_id ON public.knowledge_articles(tenant_id);
CREATE INDEX knowledge_articles_category_id ON public.knowledge_articles(category_id);
CREATE INDEX knowledge_articles_status ON public.knowledge_articles(tenant_id, status);

-- ---------------------------------------------------------------------------
-- 4. RLS policies
-- ---------------------------------------------------------------------------

ALTER TABLE public.knowledge_articles ENABLE ROW LEVEL SECURITY;

-- I9 members (operators) can see all articles across tenants
CREATE POLICY "knowledge_articles_select_i9"
  ON public.knowledge_articles FOR SELECT
  USING ((SELECT public.is_i9_member()));

-- Requesters: only published articles in their tenant
CREATE POLICY "knowledge_articles_select_requester"
  ON public.knowledge_articles FOR SELECT
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND status = 'published'
    AND (SELECT public.requesting_user_role()) = 'requester'
  );

-- Agents/Admins: all articles (including drafts) in their tenant
CREATE POLICY "knowledge_articles_select_agent"
  ON public.knowledge_articles FOR SELECT
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('agent', 'admin')
  );

-- Agents/Admins: insert articles in their tenant
CREATE POLICY "knowledge_articles_insert_agent"
  ON public.knowledge_articles FOR INSERT
  WITH CHECK (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('agent', 'admin')
  );

-- Agents/Admins: update articles in their tenant
CREATE POLICY "knowledge_articles_update_agent"
  ON public.knowledge_articles FOR UPDATE
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('agent', 'admin')
  )
  WITH CHECK (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('agent', 'admin')
  );

-- Agents/Admins: delete articles in their tenant
CREATE POLICY "knowledge_articles_delete_agent"
  ON public.knowledge_articles FOR DELETE
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('agent', 'admin')
  );

-- ---------------------------------------------------------------------------
-- 5. Search RPC with ranking and snippets
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.search_knowledge_articles(
  search_query text,
  p_tenant_id uuid
)
RETURNS TABLE (
  id uuid,
  title text,
  content text,
  category_id uuid,
  view_count integer,
  created_at timestamptz,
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
    ka.created_at,
    ts_rank(ka.fts, websearch_to_tsquery('portuguese', search_query)) AS rank,
    ts_headline(
      'portuguese',
      ka.content,
      websearch_to_tsquery('portuguese', search_query),
      'StartSel=<mark>, StopSel=</mark>, MaxWords=35, MinWords=15'
    ) AS snippet
  FROM public.knowledge_articles ka
  WHERE ka.tenant_id = p_tenant_id
    AND ka.status = 'published'
    AND ka.fts @@ websearch_to_tsquery('portuguese', search_query)
  ORDER BY rank DESC
  LIMIT 20;
END;
$$;

-- ---------------------------------------------------------------------------
-- 6. Increment views RPC
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.increment_article_views(article_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.knowledge_articles
  SET view_count = view_count + 1
  WHERE id = article_id;
END;
$$;

-- ---------------------------------------------------------------------------
-- 7. updated_at trigger
-- ---------------------------------------------------------------------------

CREATE TRIGGER set_knowledge_articles_updated_at
  BEFORE UPDATE ON public.knowledge_articles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
