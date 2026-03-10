-- Make category_id optional on tickets (allows ticket creation without categories)
ALTER TABLE public.tickets ALTER COLUMN category_id DROP NOT NULL;
