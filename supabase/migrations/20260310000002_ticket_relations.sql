-- ticket_relations: join table for linking related tickets (TICK-08)
CREATE TABLE public.ticket_relations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  related_ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  relation_type text NOT NULL DEFAULT 'related'
    CHECK (relation_type IN ('related', 'blocks', 'blocked_by', 'duplicate')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(ticket_id, related_ticket_id),
  CHECK (ticket_id <> related_ticket_id)
);

ALTER TABLE public.ticket_relations ENABLE ROW LEVEL SECURITY;

-- SELECT: anyone who can see the ticket (i9 members or requester)
CREATE POLICY "ticket_relations_select" ON public.ticket_relations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_relations.ticket_id
        AND (
          is_i9_member()
          OR t.requester_id = auth.uid()
        )
    )
  );

-- INSERT: i9 members only (agents/admins)
CREATE POLICY "ticket_relations_insert" ON public.ticket_relations
  FOR INSERT WITH CHECK (is_i9_member());

-- DELETE: i9 members only
CREATE POLICY "ticket_relations_delete" ON public.ticket_relations
  FOR DELETE USING (is_i9_member());
