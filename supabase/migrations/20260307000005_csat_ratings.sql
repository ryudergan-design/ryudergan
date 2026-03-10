-- ============================================================================
-- CSAT Ratings table
-- Stores customer satisfaction ratings for resolved tickets.
-- One rating per ticket per user enforced via unique constraint.
-- ============================================================================

CREATE TABLE csat_ratings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- One rating per ticket per user
ALTER TABLE csat_ratings
  ADD CONSTRAINT csat_ratings_ticket_user_unique
  UNIQUE (ticket_id, user_id);

-- Indexes for common query patterns
CREATE INDEX idx_csat_ratings_ticket ON csat_ratings(ticket_id);
CREATE INDEX idx_csat_ratings_tenant ON csat_ratings(tenant_id);
CREATE INDEX idx_csat_ratings_created ON csat_ratings(created_at DESC);

-- ============================================================================
-- RLS Policies
-- ============================================================================

ALTER TABLE csat_ratings ENABLE ROW LEVEL SECURITY;

-- Requesters can insert their own ratings
CREATE POLICY csat_ratings_insert_own
  ON csat_ratings FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Requesters can view their own ratings
CREATE POLICY csat_ratings_select_own
  ON csat_ratings FOR SELECT
  USING (user_id = auth.uid());

-- Agents and admins can view all ratings within their tenant
CREATE POLICY csat_ratings_select_tenant
  ON csat_ratings FOR SELECT
  USING (
    tenant_id = requesting_org_id()
    AND EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
        AND user_profiles.role IN ('atendente', 'admin')
    )
  );

-- i9 super-admins can view all ratings (cross-tenant)
CREATE POLICY csat_ratings_select_i9
  ON csat_ratings FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
        AND user_profiles.role = 'admin'
        AND user_profiles.organization_id = '00000000-0000-0000-0000-000000000000'
    )
  );
