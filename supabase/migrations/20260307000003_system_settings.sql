-- Migration: system_settings table
-- Phase 7 Plan 01 - Administration foundations
-- Key-value store for global system configuration

CREATE TABLE public.system_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

-- Seed with defaults
INSERT INTO public.system_settings (key, value) VALUES
  ('system_name', '"I9 Desk"'),
  ('business_hours', '{"start": "08:00", "end": "18:00", "days": [1,2,3,4,5]}');

-- RLS: all authenticated can read, only admins can update
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "anyone_can_read_settings" ON public.system_settings
FOR SELECT TO authenticated
USING (true);

CREATE POLICY "admins_can_update_settings" ON public.system_settings
FOR UPDATE TO authenticated
USING (
  (SELECT public.requesting_user_role()) = 'admin'
);
