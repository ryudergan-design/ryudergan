-- 00001_organizations.sql
-- Creates the organizations table for multi-tenant support.
-- Each client company is an organization; I9 is the operator org.

CREATE TABLE public.organizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Seed the 4 organizations (I9 operator + 3 client orgs)
INSERT INTO public.organizations (name, slug) VALUES
  ('I9', 'i9'),
  ('NEXT', 'next'),
  ('Elevate', 'elevate'),
  ('Adscale', 'adscale');
