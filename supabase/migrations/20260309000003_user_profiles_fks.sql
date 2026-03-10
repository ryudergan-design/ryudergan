-- Add FK constraints from tickets, ticket_comments, and ticket_history
-- to user_profiles(user_id) so PostgREST can resolve joins like:
--   requester:user_profiles!requester_id(full_name)

-- tickets.requester_id → user_profiles.user_id
ALTER TABLE public.tickets
  ADD CONSTRAINT fk_tickets_requester_profile
  FOREIGN KEY (requester_id) REFERENCES public.user_profiles(user_id);

-- tickets.assigned_to → user_profiles.user_id
ALTER TABLE public.tickets
  ADD CONSTRAINT fk_tickets_assignee_profile
  FOREIGN KEY (assigned_to) REFERENCES public.user_profiles(user_id);

-- ticket_comments.author_id → user_profiles.user_id
ALTER TABLE public.ticket_comments
  ADD CONSTRAINT fk_comments_author_profile
  FOREIGN KEY (author_id) REFERENCES public.user_profiles(user_id);

-- ticket_history.actor_id → user_profiles.user_id
ALTER TABLE public.ticket_history
  ADD CONSTRAINT fk_history_actor_profile
  FOREIGN KEY (actor_id) REFERENCES public.user_profiles(user_id);
