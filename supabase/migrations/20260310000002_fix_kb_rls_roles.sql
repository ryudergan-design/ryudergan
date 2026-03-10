-- Migration: Fix KB RLS role names
--
-- The original policies use English role names ('requester', 'agent')
-- but the system uses Portuguese names ('solicitante', 'atendente').
-- Fix all affected policies.
--
-- Idempotent: uses DROP POLICY IF EXISTS before each CREATE.

-- ---------------------------------------------------------------------------
-- SELECT: Requesters (solicitante) - published articles only
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "knowledge_articles_select_requester" ON public.knowledge_articles;
CREATE POLICY "knowledge_articles_select_requester"
  ON public.knowledge_articles FOR SELECT
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND status = 'published'
    AND (SELECT public.requesting_user_role()) = 'solicitante'
  );

-- ---------------------------------------------------------------------------
-- SELECT: Agents/Admins (atendente/admin) - all articles including drafts
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "knowledge_articles_select_agent" ON public.knowledge_articles;
CREATE POLICY "knowledge_articles_select_agent"
  ON public.knowledge_articles FOR SELECT
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('atendente', 'admin')
  );

-- ---------------------------------------------------------------------------
-- INSERT: Agents/Admins (atendente/admin)
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "knowledge_articles_insert_agent" ON public.knowledge_articles;
CREATE POLICY "knowledge_articles_insert_agent"
  ON public.knowledge_articles FOR INSERT
  WITH CHECK (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('atendente', 'admin')
  );

-- ---------------------------------------------------------------------------
-- UPDATE: Agents/Admins (atendente/admin)
-- ---------------------------------------------------------------------------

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

-- ---------------------------------------------------------------------------
-- DELETE: Agents/Admins (atendente/admin)
-- ---------------------------------------------------------------------------

DROP POLICY IF EXISTS "knowledge_articles_delete_agent" ON public.knowledge_articles;
CREATE POLICY "knowledge_articles_delete_agent"
  ON public.knowledge_articles FOR DELETE
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('atendente', 'admin')
  );
