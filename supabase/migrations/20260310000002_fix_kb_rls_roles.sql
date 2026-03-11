-- Fix KB RLS role names to use Portuguese names ('solicitante', 'atendente')
-- The system uses Portuguese names instead of English ones.

-- Requesters: only published articles in their tenant
DROP POLICY IF EXISTS "knowledge_articles_select_requester" ON public.knowledge_articles;
CREATE POLICY "knowledge_articles_select_requester"
  ON public.knowledge_articles FOR SELECT
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND status = 'published'
    AND (SELECT public.requesting_user_role()) = 'solicitante'
  );

-- Agents/Admins: all articles (including drafts) in their tenant
DROP POLICY IF EXISTS "knowledge_articles_select_agent" ON public.knowledge_articles;
CREATE POLICY "knowledge_articles_select_agent"
  ON public.knowledge_articles FOR SELECT
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('atendente', 'admin')
  );

-- Agents/Admins: insert articles in their tenant
DROP POLICY IF EXISTS "knowledge_articles_insert_agent" ON public.knowledge_articles;
CREATE POLICY "knowledge_articles_insert_agent"
  ON public.knowledge_articles FOR INSERT
  WITH CHECK (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('atendente', 'admin')
  );

-- Agents/Admins: update articles in their tenant
DROP POLICY IF EXISTS "knowledge_articles_update_agent" ON public.knowledge_articles;
CREATE POLICY "knowledge_articles_update_agent"
  ON public.knowledge_articles FOR UPDATE
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('atendente', 'admin')
  )
  WITH CHECK (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('atendente', 'admin')
  );

-- Agents/Admins: delete articles in their tenant
DROP POLICY IF EXISTS "knowledge_articles_delete_agent" ON public.knowledge_articles;
CREATE POLICY "knowledge_articles_delete_agent"
  ON public.knowledge_articles FOR DELETE
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('atendente', 'admin')
  );
