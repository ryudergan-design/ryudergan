-- Fix CSAT RLS policies to enforce ticket ownership
-- Only the actual requester of a ticket can rate it.

DROP POLICY IF EXISTS csat_ratings_insert_own ON public.csat_ratings;
CREATE POLICY csat_ratings_insert_own
  ON public.csat_ratings FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.tickets
      WHERE id = ticket_id
        AND requester_id = auth.uid()
        AND status IN ('resolved', 'closed')
    )
  );

-- Requesters can only view their own ratings
DROP POLICY IF EXISTS csat_ratings_select_own ON public.csat_ratings;
CREATE POLICY csat_ratings_select_own
  ON public.csat_ratings FOR SELECT
  USING (user_id = auth.uid());

-- Re-check existing agent/admin select policy for correct roles
DROP POLICY IF EXISTS csat_ratings_select_tenant ON public.csat_ratings;
CREATE POLICY csat_ratings_select_tenant
  ON public.csat_ratings FOR SELECT
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('atendente', 'admin')
  );
