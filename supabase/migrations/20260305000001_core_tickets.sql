-- Migration: Core ticket tables
--
-- Creates the foundational ticket domain tables:
-- 1. departments (organizational units)
-- 2. categories (ticket classification, linked to departments and SLA policies)
-- 3. tickets (main ticket table)
-- 4. ticket_comments (public and internal comments)
-- 5. ticket_history (change log for auditing)
-- 6. RLS policies for tenant-scoped access
-- 7. Indexes for common queries

-- ---------------------------------------------------------------------------
-- 1. departments table
-- ---------------------------------------------------------------------------

CREATE TABLE public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  name text NOT NULL,
  description text,
  color text NOT NULL DEFAULT '#6366f1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_departments_tenant ON public.departments(tenant_id);

-- ---------------------------------------------------------------------------
-- 2. categories table
-- ---------------------------------------------------------------------------

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  name text NOT NULL,
  description text,
  department_id uuid REFERENCES public.departments(id),
  sla_policy_id uuid, -- FK added after sla_policies table exists
  color text NOT NULL DEFAULT '#06b6d4',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_categories_tenant ON public.categories(tenant_id);
CREATE INDEX idx_categories_department ON public.categories(department_id);

-- ---------------------------------------------------------------------------
-- 3. tickets table
-- ---------------------------------------------------------------------------

CREATE TABLE public.tickets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_progress', 'awaiting_client', 'resolved', 'closed')),
  priority text NOT NULL DEFAULT 'medium'
    CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  category_id uuid NOT NULL REFERENCES public.categories(id),
  department_id uuid REFERENCES public.departments(id),
  requester_id uuid NOT NULL REFERENCES auth.users(id),
  assigned_to uuid REFERENCES auth.users(id),
  tags text[] DEFAULT '{}',
  due_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_tickets_tenant ON public.tickets(tenant_id);
CREATE INDEX idx_tickets_status ON public.tickets(tenant_id, status);
CREATE INDEX idx_tickets_priority ON public.tickets(tenant_id, priority);
CREATE INDEX idx_tickets_requester ON public.tickets(requester_id);
CREATE INDEX idx_tickets_assigned ON public.tickets(assigned_to);
CREATE INDEX idx_tickets_category ON public.tickets(category_id);
CREATE INDEX idx_tickets_department ON public.tickets(department_id);
CREATE INDEX idx_tickets_created ON public.tickets(created_at DESC);

-- ---------------------------------------------------------------------------
-- 4. ticket_comments table
-- ---------------------------------------------------------------------------

CREATE TABLE public.ticket_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES auth.users(id),
  content text NOT NULL,
  is_internal boolean NOT NULL DEFAULT false,
  attachment_paths text[] DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_comments_ticket ON public.ticket_comments(ticket_id, created_at);

-- ---------------------------------------------------------------------------
-- 5. ticket_history table
-- ---------------------------------------------------------------------------

CREATE TABLE public.ticket_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL REFERENCES auth.users(id),
  action text NOT NULL,
  field_name text,
  old_value text,
  new_value text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_history_ticket ON public.ticket_history(ticket_id, created_at);

-- ---------------------------------------------------------------------------
-- 6. RLS policies
-- ---------------------------------------------------------------------------

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_history ENABLE ROW LEVEL SECURITY;

-- departments: I9 members can read all
CREATE POLICY "departments_select_i9"
  ON public.departments FOR SELECT TO authenticated
  USING ((SELECT public.is_i9_member()));

-- departments: tenant members can read own
CREATE POLICY "departments_select_tenant"
  ON public.departments FOR SELECT TO authenticated
  USING (tenant_id = (SELECT public.requesting_org_id()));

-- departments: admins can manage
CREATE POLICY "departments_insert_admin"
  ON public.departments FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  );

CREATE POLICY "departments_update_admin"
  ON public.departments FOR UPDATE TO authenticated
  USING (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  );

-- categories: I9 members can read all
CREATE POLICY "categories_select_i9"
  ON public.categories FOR SELECT TO authenticated
  USING ((SELECT public.is_i9_member()));

-- categories: tenant members can read own
CREATE POLICY "categories_select_tenant"
  ON public.categories FOR SELECT TO authenticated
  USING (tenant_id = (SELECT public.requesting_org_id()));

-- categories: admins can manage
CREATE POLICY "categories_insert_admin"
  ON public.categories FOR INSERT TO authenticated
  WITH CHECK (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  );

CREATE POLICY "categories_update_admin"
  ON public.categories FOR UPDATE TO authenticated
  USING (
    (SELECT public.requesting_user_role()) = 'admin'
    AND tenant_id = (SELECT public.requesting_org_id())
  );

-- tickets: requesters can see own tickets
CREATE POLICY "tickets_select_requester"
  ON public.tickets FOR SELECT TO authenticated
  USING (requester_id = auth.uid());

-- tickets: I9 members (agents/admins) can see all tickets
CREATE POLICY "tickets_select_i9"
  ON public.tickets FOR SELECT TO authenticated
  USING ((SELECT public.is_i9_member()));

-- tickets: authenticated users can create tickets in their tenant
CREATE POLICY "tickets_insert_auth"
  ON public.tickets FOR INSERT TO authenticated
  WITH CHECK (tenant_id = (SELECT public.requesting_org_id()));

-- tickets: I9 members can update any ticket
CREATE POLICY "tickets_update_i9"
  ON public.tickets FOR UPDATE TO authenticated
  USING ((SELECT public.is_i9_member()));

-- tickets: requesters can update own tickets (limited by app logic)
CREATE POLICY "tickets_update_requester"
  ON public.tickets FOR UPDATE TO authenticated
  USING (requester_id = auth.uid());

-- ticket_comments: visible if user can see the ticket
CREATE POLICY "comments_select_ticket_viewer"
  ON public.ticket_comments FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_id
        AND (t.requester_id = auth.uid() OR (SELECT public.is_i9_member()))
    )
    -- hide internal notes from requesters
    AND (NOT is_internal OR (SELECT public.is_i9_member()))
  );

-- ticket_comments: insert if user can see the ticket
CREATE POLICY "comments_insert_auth"
  ON public.ticket_comments FOR INSERT TO authenticated
  WITH CHECK (
    author_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_id
        AND (t.requester_id = auth.uid() OR (SELECT public.is_i9_member()))
    )
  );

-- ticket_history: visible if user can see the ticket
CREATE POLICY "history_select_ticket_viewer"
  ON public.ticket_history FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.tickets t
      WHERE t.id = ticket_id
        AND (t.requester_id = auth.uid() OR (SELECT public.is_i9_member()))
    )
  );

-- ticket_history: insert by system/agents
CREATE POLICY "history_insert_auth"
  ON public.ticket_history FOR INSERT TO authenticated
  WITH CHECK (actor_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 7. updated_at triggers
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER departments_updated_at
  BEFORE UPDATE ON public.departments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER tickets_updated_at
  BEFORE UPDATE ON public.tickets
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
