-- Migration: Full-text search columns for global search
--
-- Adds generated tsvector columns and GIN indexes to:
-- 1. tickets table (Portuguese config for title)
-- 2. user_profiles table (simple config for name/email)
-- Note: knowledge_articles.fts already exists from Phase 8

-- ---------------------------------------------------------------------------
-- 1. tickets FTS column
-- ---------------------------------------------------------------------------

ALTER TABLE public.tickets
ADD COLUMN fts tsvector
GENERATED ALWAYS AS (
  to_tsvector('portuguese', coalesce(title, ''))
) STORED;

CREATE INDEX tickets_fts ON public.tickets USING gin (fts);

-- ---------------------------------------------------------------------------
-- 2. user_profiles FTS column
-- ---------------------------------------------------------------------------

ALTER TABLE public.user_profiles
ADD COLUMN fts tsvector
GENERATED ALWAYS AS (
  to_tsvector('simple', coalesce(full_name, ''))
) STORED;

CREATE INDEX user_profiles_fts ON public.user_profiles USING gin (fts);
