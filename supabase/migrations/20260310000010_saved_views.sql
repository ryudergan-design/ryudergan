-- Migration: saved_views table
--
-- Stores user-created custom views (filter presets) for the ticket queue.
-- Each view belongs to a user within a tenant. RLS restricts access to own rows.

CREATE TABLE IF NOT EXISTS public.saved_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  name text NOT NULL,
  filters jsonb NOT NULL DEFAULT '{}',
  sort_by text NOT NULL DEFAULT 'created_at',
  sort_order text NOT NULL DEFAULT 'desc' CHECK (sort_order IN ('asc', 'desc')),
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for common access patterns
CREATE INDEX saved_views_user_id_idx ON public.saved_views(user_id);
CREATE INDEX saved_views_tenant_id_idx ON public.saved_views(tenant_id);

-- Enable RLS
ALTER TABLE public.saved_views ENABLE ROW LEVEL SECURITY;

-- Users can only see their own views
CREATE POLICY "Users can select own views"
  ON public.saved_views FOR SELECT
  USING (user_id = auth.uid());

-- Users can create views in their own tenant
CREATE POLICY "Users can insert own views"
  ON public.saved_views FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND tenant_id = requesting_org_id()
  );

-- Users can update their own views
CREATE POLICY "Users can update own views"
  ON public.saved_views FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own views
CREATE POLICY "Users can delete own views"
  ON public.saved_views FOR DELETE
  USING (user_id = auth.uid());

-- Auto-update updated_at timestamp
CREATE TRIGGER saved_views_updated_at
  BEFORE UPDATE ON public.saved_views
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
