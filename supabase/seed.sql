-- seed.sql
-- Idempotent seed data for organizations.
-- Safe to run multiple times (ON CONFLICT DO NOTHING).

INSERT INTO public.organizations (name, slug) VALUES
  ('I9', 'i9'),
  ('NEXT', 'next'),
  ('Elevate', 'elevate'),
  ('Adscale', 'adscale')
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- Bootstrap admin user (run after migrations and seed):
--
-- Step 1: Create the auth user via Supabase CLI:
--   npx supabase auth admin create-user --email admin@i9.com --password <CHANGE_ME> --email-confirm
--
-- Step 2: Note the user ID from the output, then insert the profile:
--   INSERT INTO public.user_profiles (user_id, organization_id, role, full_name)
--   VALUES ('<USER_ID_FROM_STEP_1>', (SELECT id FROM public.organizations WHERE slug = 'i9'), 'admin', 'Admin I9');
--
-- Step 3: Verify:
--   SELECT up.full_name, up.role, o.name AS org
--   FROM public.user_profiles up
--   JOIN public.organizations o ON o.id = up.organization_id
--   WHERE up.role = 'admin';
-- ============================================================================
