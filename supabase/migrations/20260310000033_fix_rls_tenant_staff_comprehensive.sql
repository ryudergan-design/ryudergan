-- Migration: Fix RLS for tenant staff (admins and atendentes)
-- 
-- Allows staff members of any tenant to:
-- 1. View all tickets in their tenant.
-- 2. Update all tickets in their tenant.
-- 3. View all comments (including internal) in their tenant's tickets.
-- 4. View all history in their tenant's tickets.

-- 1. Tickets Table
DROP POLICY IF EXISTS "tickets_select_tenant_staff" ON public.tickets;
CREATE POLICY "tickets_select_tenant_staff"
  ON public.tickets FOR SELECT TO authenticated
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('admin', 'atendente')
  );

DROP POLICY IF EXISTS "tickets_update_tenant_staff" ON public.tickets;
CREATE POLICY "tickets_update_tenant_staff"
  ON public.tickets FOR UPDATE TO authenticated
  USING (
    tenant_id = (SELECT public.requesting_org_id())
    AND (SELECT public.requesting_user_role()) IN ('admin', 'atendente')
  );

-- 2. Ticket Comments Table
-- We need to drop the old viewer policy and replace it with one that includes tenant staff
DROP POLICY IF EXISTS "comments_select_ticket_viewer" ON public.ticket_comments;
CREATE POLICY "comments_select_ticket_viewer"
  ON public.ticket_comments FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_id
        AND (
          t.requester_id = auth.uid() 
          OR (SELECT public.is_i9_member())
          OR (
            t.tenant_id = (SELECT public.requesting_org_id())
            AND (SELECT public.requesting_user_role()) IN ('admin', 'atendente')
          )
        )
    )
    -- hide internal notes from requesters, but show to I9 and tenant staff
    AND (
      NOT is_internal 
      OR (SELECT public.is_i9_member())
      OR (SELECT public.requesting_user_role()) IN ('admin', 'atendente')
    )
  );

-- 3. Ticket History Table
DROP POLICY IF EXISTS "history_select_ticket_viewer" ON public.ticket_history;
CREATE POLICY "history_select_ticket_viewer"
  ON public.ticket_history FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_id
        AND (
          t.requester_id = auth.uid() 
          OR (SELECT public.is_i9_member())
          OR (
            t.tenant_id = (SELECT public.requesting_org_id())
            AND (SELECT public.requesting_user_role()) IN ('admin', 'atendente')
          )
        )
    )
  );
