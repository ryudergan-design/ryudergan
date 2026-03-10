-- Migration: Automatic ticket change logging via trigger
--
-- This trigger fires AFTER UPDATE on the tickets table and logs changes
-- to tracked fields (status, priority, category_id, assigned_to) into
-- the ticket_history table.
--
-- Note: Ticket creation events (INSERTs) are logged by application code
-- in the createTicket server action, since triggers only fire on UPDATE.

-- ---------------------------------------------------------------------------
-- Trigger function
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.log_ticket_changes()
RETURNS TRIGGER AS $$
BEGIN
  -- Log status changes
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.ticket_history (ticket_id, actor_id, action, field_name, old_value, new_value, created_at)
    VALUES (NEW.id, auth.uid(), 'field_changed', 'status', OLD.status::text, NEW.status::text, now());
  END IF;

  -- Log priority changes
  IF OLD.priority IS DISTINCT FROM NEW.priority THEN
    INSERT INTO public.ticket_history (ticket_id, actor_id, action, field_name, old_value, new_value, created_at)
    VALUES (NEW.id, auth.uid(), 'field_changed', 'priority', OLD.priority::text, NEW.priority::text, now());
  END IF;

  -- Log category changes
  IF OLD.category_id IS DISTINCT FROM NEW.category_id THEN
    INSERT INTO public.ticket_history (ticket_id, actor_id, action, field_name, old_value, new_value, created_at)
    VALUES (NEW.id, auth.uid(), 'field_changed', 'category_id', OLD.category_id::text, NEW.category_id::text, now());
  END IF;

  -- Log assignment changes
  IF OLD.assigned_to IS DISTINCT FROM NEW.assigned_to THEN
    INSERT INTO public.ticket_history (ticket_id, actor_id, action, field_name, old_value, new_value, created_at)
    VALUES (NEW.id, auth.uid(), 'field_changed', 'assigned_to', OLD.assigned_to::text, NEW.assigned_to::text, now());
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = '';

-- ---------------------------------------------------------------------------
-- Trigger
-- ---------------------------------------------------------------------------

CREATE TRIGGER ticket_changes_trigger
  AFTER UPDATE ON public.tickets
  FOR EACH ROW
  EXECUTE FUNCTION public.log_ticket_changes();
