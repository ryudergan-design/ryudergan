-- Migration: Add sistema and empresa columns to tickets
--
-- sistema: which system the ticket is about (N-HUB, ELEVATER, ADSCALE)
-- empresa: which company is opening the ticket (ELEVATE, NEXT)

ALTER TABLE public.tickets
  ADD COLUMN sistema text,
  ADD COLUMN empresa text;
