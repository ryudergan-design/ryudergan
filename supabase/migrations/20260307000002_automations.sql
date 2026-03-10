-- Migration: automations table
-- Phase 7 Plan 01 - Administration foundations
-- Stores no-code automation rules with JSONB conditions/actions

CREATE TABLE public.automations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  conditions jsonb NOT NULL DEFAULT '[]'::jsonb,
  actions jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_by uuid NOT NULL REFERENCES auth.users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- RLS: only admins can manage automations
ALTER TABLE public.automations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admins_manage_automations" ON public.automations
FOR ALL TO authenticated
USING (
  (SELECT public.requesting_user_role()) = 'admin'
);
