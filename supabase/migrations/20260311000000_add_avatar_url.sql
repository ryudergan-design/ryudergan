-- Migration: Add missing avatar_url to user_profiles
-- This fixes the 400 error in ticket list queries.

ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS avatar_url text;
