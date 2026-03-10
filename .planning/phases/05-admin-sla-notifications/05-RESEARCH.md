# Phase 5: Admin, SLA & Notifications - Research

**Researched:** 2026-03-10
**Domain:** Admin panel CRUD, SLA time calculation with business hours, transactional email notifications
**Confidence:** HIGH

## Summary

Phase 5 consolidates admin management (users, departments, categories), SLA policy configuration with business-hours-aware timers, canned templates, and email notifications into a single phase. The database schema is largely in place -- `sla_policies`, `business_hours_config`, `departments`, `categories`, `notifications`, `audit_logs`, and `user_profiles` tables already exist with RLS policies. The main work is building the admin UI under `/admin` with a navy sidebar, implementing SLA time calculation logic in TypeScript (business-hours-aware countdown), creating 3 new migrations (canned_templates, notification_settings, user_profiles.is_active), and wiring Resend + React Email for transactional emails.

The existing `createAdminClient()` (service_role) in `src/lib/supabase/admin.ts` handles user management via `auth.admin.*` methods. The established pattern of `next-safe-action` + `zod` schemas + `createClient()` from server.ts applies to all CRUD operations. Shadcn/ui provides every UI primitive needed (sidebar, table, tabs, dialog, form, switch, progress, collapsible).

**Primary recommendation:** Structure the phase as: (1) migrations + admin layout/sidebar, (2) user management CRUD, (3) departments & categories CRUD, (4) SLA policies + business hours config, (5) SLA badges/timers on tickets, (6) canned templates + notification settings + email sending.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Sidebar admin navy (same style as Desk) with icons + labels: Usuarios, Departamentos & Categorias, SLA, Horario Comercial, Templates, Notificacoes
- Admin dashboard at /admin with summary cards (counters: X users, X departments, X categories, X SLA policies)
- Admin can toggle between /desk and /admin via links in respective sidebars
- User creation: two modes -- invite by email (Supabase inviteUserByEmail) OR direct creation with temp password
- User table columns: Nome, Email, Role, Status, Departamento, Ultimo acesso
- Deactivate user = soft delete via is_active field (needs migration). Can be reactivated
- Departments & Categories: single sidebar entry, single page with 2 tabs
- SLA policy form: name, description + 4x2 grid (Urgente/Alta/Media/Baixa x Tempo Resposta/Tempo Resolucao) in hours/minutes
- Business hours: separate page with start_hour, end_hour, working_days, timezone config
- SLA badges: mini progress bar in ticket list (green/yellow/red), collapsible SLA section in ticket detail sidebar with dual progress bars
- SLA timer pauses when status = 'awaiting_client' (uses sla_paused_at, sla_elapsed_paused fields)
- Progress bar colors: green (>50% remaining), yellow (25-50%), red (<25% or breached)
- Canned templates: CRUD with name, content, optional category. Needs canned_templates migration
- Email provider: Resend with React Email templates
- 4 email events: ticket created, assigned, new reply, resolved
- Admin can customize email template titles and bodies (editor in admin + DB storage)
- Notification config: matrix of toggles (rows=events, columns=channels email/in-app)
- Needs migrations: canned_templates, notification_settings, email_templates

### Claude's Discretion
- Design of admin dashboard cards
- Loading states and table skeletons
- Animations and transitions
- Responsive/mobile layout for admin area
- Email template editor format (textarea vs simple rich text)
- Debounce and optimization of SLA timers on frontend
- Visual style of SLA progress bars

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| ADMN-01 | Admin can list, create, edit, and deactivate user accounts | createAdminClient() provides auth.admin.createUser/inviteUserByEmail/updateUserById. user_profiles table exists. Needs is_active migration |
| ADMN-02 | Admin can assign roles (admin, atendente, solicitante) to users | user_profiles.role field exists with CHECK constraint. Update via safe-action + service_role client |
| ADMN-03 | Admin can create and manage departments | departments table + RLS policies exist. Standard CRUD with safe-action |
| ADMN-04 | Admin can create and manage ticket categories | categories table + RLS policies exist. Standard CRUD with safe-action |
| SLA-01 | Admin can create SLA policies with response/resolution time targets | sla_policies table exists with priority_times JSONB. Admin RLS policies in place |
| SLA-02 | Admin can configure business hours schedule | business_hours_config table exists (1 per tenant). Admin update RLS in place |
| SLA-03 | SLA badges display on tickets showing time remaining or breach status | Ticket SLA fields exist. Need frontend SLA calculator + progress bar components |
| SLA-04 | SLA timer respects business hours (pauses outside working hours) | business_hours_config provides schedule. Need TypeScript business-hours calculator. Known blocker: cron job does NOT check business hours |
| SETT-01 | Admin can manage canned response templates | Needs canned_templates migration + CRUD actions + admin UI |
| SETT-02 | Admin can configure notification preferences (which events trigger emails) | Needs notification_settings migration + matrix UI with toggles |
| SETT-03 | Email notifications sent for key events (new ticket, assigned, replied, resolved) | Resend + @react-email/components already installed. Need send-notification action + React Email templates |
</phase_requirements>

## Standard Stack

### Core (already installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next-safe-action | ^8.1.8 | Type-safe server actions | Project standard for all mutations |
| zod | ^4.3.6 | Schema validation | Pairs with safe-action + react-hook-form |
| @supabase/ssr | ^0.9.0 | Server-side Supabase client | Cookie-based auth for Next.js App Router |
| @supabase/supabase-js | ^2.98.0 | Supabase JS client | Required for auth.admin.* methods |
| react-hook-form | ^7.71.2 | Form state management | Project standard with @hookform/resolvers |
| @hookform/resolvers | ^5.2.2 | Zod resolver for RHF | Bridges zod schemas to react-hook-form |
| resend | ^6.9.3 | Transactional email API | Already chosen, already installed |
| @react-email/components | ^1.0.8 | React email templates | Already installed, pairs with Resend |
| @react-email/render | ^2.0.4 | Render React to HTML for email | Already installed |
| date-fns | ^4.1.0 | Date manipulation | Already installed, used for SLA calculations |
| lucide-react | ^0.577.0 | Icons | Project standard iconography |
| @tanstack/react-table | ^8.21.3 | Headless table logic | Already installed, for admin data tables |

### Supporting (already installed)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| sonner | ^2.0.7 | Toast notifications | Success/error feedback on CRUD actions |
| use-debounce | ^10.1.0 | Debounce hooks | SLA timer refresh debouncing |
| jwt-decode | ^4.0.0 | JWT claim extraction | getTenantId helper, already in use |

### No New Dependencies Needed
All required packages are already in package.json. No npm install needed for this phase.

## Architecture Patterns

### Admin Route Structure
```
src/app/(admin)/
  layout.tsx               # Admin layout with sidebar
  admin/
    page.tsx               # Dashboard with stat cards
    users/
      page.tsx             # User list with table
      new/page.tsx         # Create user form
      [id]/edit/page.tsx   # Edit user form
    departments/
      page.tsx             # Tabs: Departments + Categories
    sla/
      page.tsx             # SLA policies list
      new/page.tsx         # Create SLA policy
      [id]/page.tsx        # Edit SLA policy
    business-hours/
      page.tsx             # Business hours config form
    templates/
      page.tsx             # Canned templates list + CRUD
    notifications/
      page.tsx             # Notification settings matrix
```

### Server Action Pattern (established)
```
src/lib/actions/
  admin-users.ts           # User CRUD (uses createAdminClient)
  admin-departments.ts     # Department CRUD
  admin-categories.ts      # Category CRUD
  admin-sla.ts             # SLA policy CRUD
  admin-business-hours.ts  # Business hours config
  admin-templates.ts       # Canned templates CRUD
  admin-notifications.ts   # Notification settings
  send-notification.ts     # Email sending via Resend
```

### Pattern 1: Admin CRUD Action (with audit logging)
**What:** Safe-action that validates admin role, performs mutation, logs to audit_logs
**When to use:** All admin write operations
**Example:**
```typescript
// Source: established project pattern from ticket-actions.ts + createAdminClient
'use server'
import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTenantId } from '@/lib/get-tenant-id'

const createDepartmentSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/),
})

export const createDepartment = actionClient
  .schema(createDepartmentSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Nao autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organizacao nao encontrada')

    // RLS enforces admin-only, but explicit check is good practice
    const { data, error } = await supabase
      .from('departments')
      .insert({ name: parsedInput.name, description: parsedInput.description, color: parsedInput.color, tenant_id: tenantId })
      .select('id')
      .single()

    if (error) throw new Error('Erro ao criar departamento')

    // Audit log (via admin client to bypass RLS)
    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'create',
      entity_type: 'department',
      entity_id: data.id,
      new_data: parsedInput,
    })

    revalidatePath('/admin')
    return { id: data.id }
  })
```

### Pattern 2: User Invite via Service Role
**What:** Create user via auth.admin API (requires service_role key)
**When to use:** Admin creating/inviting users
**Example:**
```typescript
// Source: Supabase docs - auth.admin.inviteUserByEmail
const adminClient = createAdminClient()

// Option 1: Invite by email (sends magic link)
const { data, error } = await adminClient.auth.admin.inviteUserByEmail(email, {
  redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/confirm`,
  data: { full_name: name },
})

// Option 2: Create directly with temp password
const { data, error } = await adminClient.auth.admin.createUser({
  email,
  password: tempPassword,
  email_confirm: true,
  user_metadata: { full_name: name },
})

// Then create user_profile
if (data?.user) {
  await adminClient.from('user_profiles').insert({
    user_id: data.user.id,
    organization_id: tenantId,
    role: selectedRole,
    full_name: name,
  })
}
```

### Pattern 3: SLA Time Calculator (business-hours aware)
**What:** Calculate remaining SLA time considering business hours
**When to use:** SLA badge rendering, timer countdown
**Example:**
```typescript
// src/lib/sla/sla-calculator.ts
import { isWithinInterval, addMinutes, differenceInMinutes, setHours, setMinutes, getDay } from 'date-fns'

interface BusinessHours {
  start_hour: number
  start_minute: number
  end_hour: number
  end_minute: number
  working_days: number[]
  timezone: string
}

export function calculateSlaProgress(
  dueAt: Date,
  totalMinutes: number,
  pausedAt: Date | null,
  elapsedPaused: number,
  businessHours: BusinessHours
): { percentRemaining: number; minutesRemaining: number; status: 'green' | 'yellow' | 'red' } {
  const now = pausedAt ?? new Date()
  const effectiveDue = addMinutes(dueAt, elapsedPaused)
  const minutesRemaining = differenceInMinutes(effectiveDue, now)
  const percentRemaining = Math.max(0, (minutesRemaining / totalMinutes) * 100)

  let status: 'green' | 'yellow' | 'red'
  if (percentRemaining > 50) status = 'green'
  else if (percentRemaining > 25) status = 'yellow'
  else status = 'red'

  return { percentRemaining, minutesRemaining, status }
}
```

### Pattern 4: Resend Email Sending
**What:** Send transactional emails via Resend with React Email templates
**When to use:** Ticket events that trigger notifications
**Example:**
```typescript
// src/lib/notifications/send-notification.ts
import { Resend } from 'resend'
import { render } from '@react-email/render'
import { TicketCreatedEmail } from './email-templates/ticket-created'

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendNotificationEmail(
  to: string,
  event: 'ticket_created' | 'ticket_assigned' | 'ticket_replied' | 'ticket_resolved',
  data: Record<string, unknown>
) {
  // Check notification_settings first
  // Then render appropriate React Email template
  // Then send via Resend
  const html = await render(<TicketCreatedEmail ticketTitle={data.title as string} />)

  const { error } = await resend.emails.send({
    from: 'I9 Desk <noreply@yourdomain.com>',
    to,
    subject: `Novo ticket: ${data.title}`,
    html,
  })

  if (error) console.error('[send-notification] Error:', error)
}
```

### Anti-Patterns to Avoid
- **Never call auth.admin.* with the anon key client:** Always use `createAdminClient()` for user management operations. The regular `createClient()` from server.ts uses the anon key and cannot access admin auth methods.
- **Never compute SLA time purely from wall clock:** Always factor in business hours and paused time. The sla_elapsed_paused field tracks accumulated pause time in minutes.
- **Never send emails synchronously in the action response path:** Use fire-and-forget pattern or queue. Email failures should not block the main action.
- **Never store RESEND_API_KEY in client code:** The Resend client must only be instantiated server-side.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Data tables with sort/filter | Custom table logic | @tanstack/react-table + shadcn table | Pagination, sorting, filtering are complex; TanStack handles edge cases |
| Form validation | Manual validation | zod + react-hook-form + @hookform/resolvers | Type-safe, composable, established project pattern |
| Email HTML rendering | String concatenation | @react-email/components + render() | Cross-client email rendering is notoriously fragile |
| Toast notifications | Custom toast system | sonner (already configured) | Already wired into project via Toaster component |
| Date math with timezones | Manual Date arithmetic | date-fns (addMinutes, differenceInMinutes, etc.) | Timezone-aware date math is error-prone |
| Admin auth operations | Direct Supabase REST calls | createAdminClient() + auth.admin.* | Service role bypasses RLS, proper admin API |

## Common Pitfalls

### Pitfall 1: User Profile Not Created After Auth User Creation
**What goes wrong:** Admin creates auth user via `auth.admin.createUser()` but forgets to also insert into `user_profiles`. User can authenticate but has no role/tenant, gets stuck on /aguardando-configuracao.
**Why it happens:** Auth user creation and profile creation are two separate operations not in a transaction.
**How to avoid:** Always create user_profile immediately after auth user creation in the same action. Use createAdminClient() (service_role) for both operations to bypass RLS.
**Warning signs:** New users see "aguardando configuracao" page after login.

### Pitfall 2: SLA Cron Does Not Check Business Hours
**What goes wrong:** The `check_sla_breaches()` pg_cron function marks tickets as breached based on wall-clock time, not business hours. Tickets opened Friday evening get marked breached over the weekend.
**Why it happens:** Known blocker from STATE.md -- cron job was implemented without business-hours awareness.
**How to avoid:** Either update the SQL function to check business_hours_config before marking breaches, OR accept the current behavior and compensate in the UI by showing "adjusted" due times that account for business hours. The pragmatic approach: fix the cron function to JOIN business_hours_config and skip non-working hours.
**Warning signs:** SLA breach notifications firing on weekends/holidays.

### Pitfall 3: category_id NOT NULL in Tickets Table
**What goes wrong:** Creating tickets without a category fails because `category_id` is NOT NULL in the original migration.
**Why it happens:** Migration 20260309000002_category_id_nullable.sql exists to fix this, but may not have been applied.
**How to avoid:** Verify the nullable migration is applied. The admin must create at least one category before tickets can be created if the fix wasn't applied.
**Warning signs:** "violates not-null constraint" errors on ticket creation.

### Pitfall 4: audit_logs Has No tenant_id Column
**What goes wrong:** The audit_logs table lacks tenant_id, making it impossible to scope audit logs per tenant in a multi-tenant context.
**Why it happens:** The migration was designed with only actor_id and entity references, assuming single-org or i9 superadmin viewing.
**How to avoid:** For now, admin audit log page should filter by actor_id (users in the same org). If cross-tenant isolation is needed, add tenant_id column in a migration.
**Warning signs:** Admin sees audit entries from other tenants.

### Pitfall 5: Resend Domain Verification Required
**What goes wrong:** Emails sent from unverified domains get rejected or go to spam.
**Why it happens:** Resend requires domain verification (DNS records) before sending from a custom domain.
**How to avoid:** During development, use Resend's test domain (onboarding@resend.dev) or the default verified domain. For production, verify the sending domain in Resend dashboard.
**Warning signs:** Resend API returns 403 or emails land in spam.

### Pitfall 6: Inviting Users Across Tenants
**What goes wrong:** Admin invites user by email, but that email already exists in auth.users for a different tenant.
**Why it happens:** Supabase auth is global (not tenant-scoped). One email = one auth user.
**How to avoid:** Before inviting, check if user already exists. If so, just create a user_profile linking to the existing auth user in the new org. This is an edge case for multi-tenant but important.
**Warning signs:** "User already registered" error on invite.

## Code Examples

### Admin Sidebar Navigation Config
```typescript
// src/config/sidebar-admin.ts
import { Users, Building2, Tag, Shield, Clock, FileText, Bell } from 'lucide-react'

export const adminSidebarItems = [
  { label: 'Dashboard', href: '/admin', icon: Building2 },
  { label: 'Usuarios', href: '/admin/users', icon: Users },
  { label: 'Departamentos & Categorias', href: '/admin/departments', icon: Tag },
  { label: 'SLA', href: '/admin/sla', icon: Shield },
  { label: 'Horario Comercial', href: '/admin/business-hours', icon: Clock },
  { label: 'Templates', href: '/admin/templates', icon: FileText },
  { label: 'Notificacoes', href: '/admin/notifications', icon: Bell },
]
```

### SLA Priority Times Grid Schema
```typescript
// Zod schema for the SLA policy priority_times JSONB
const priorityTimesSchema = z.object({
  urgent: z.object({
    response_minutes: z.number().min(1),
    resolution_minutes: z.number().min(1),
  }),
  high: z.object({
    response_minutes: z.number().min(1),
    resolution_minutes: z.number().min(1),
  }),
  medium: z.object({
    response_minutes: z.number().min(1),
    resolution_minutes: z.number().min(1),
  }),
  low: z.object({
    response_minutes: z.number().min(1),
    resolution_minutes: z.number().min(1),
  }),
})

const createSlaPolicySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  priority_times: priorityTimesSchema,
})
```

### Notification Settings Matrix Data Model
```typescript
// notification_settings row per event per tenant
type NotificationEvent =
  | 'ticket_created'
  | 'ticket_assigned'
  | 'ticket_replied'
  | 'ticket_resolved'
  | 'sla_warning'
  | 'sla_breached'

interface NotificationSetting {
  id: string
  tenant_id: string
  event_type: NotificationEvent
  email_enabled: boolean
  in_app_enabled: boolean
}
```

### React Email Template Pattern
```tsx
// src/lib/notifications/email-templates/ticket-created.tsx
import { Html, Head, Body, Container, Text, Button, Hr } from '@react-email/components'

interface TicketCreatedEmailProps {
  ticketTitle: string
  ticketId: string
  requesterName: string
  ticketUrl: string
}

export function TicketCreatedEmail({ ticketTitle, ticketId, requesterName, ticketUrl }: TicketCreatedEmailProps) {
  return (
    <Html>
      <Head />
      <Body style={{ fontFamily: 'DM Sans, sans-serif', backgroundColor: '#f4f4f5' }}>
        <Container style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
          <Text style={{ fontSize: '20px', fontWeight: 'bold' }}>Novo Ticket Criado</Text>
          <Hr />
          <Text>Um novo ticket foi aberto por {requesterName}:</Text>
          <Text style={{ fontSize: '16px', fontWeight: 'bold' }}>{ticketTitle}</Text>
          <Text>ID: #{ticketId}</Text>
          <Button href={ticketUrl} style={{ backgroundColor: '#1e3a5f', color: '#fff', padding: '12px 24px', borderRadius: '6px' }}>
            Ver Ticket
          </Button>
        </Container>
      </Body>
    </Html>
  )
}
```

### SLA Progress Bar Component Pattern
```tsx
// src/components/tickets/sla-badge.tsx
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

interface SlaBadgeProps {
  percentRemaining: number
  minutesRemaining: number
  isPaused: boolean
  status: 'green' | 'yellow' | 'red'
}

const statusColors = {
  green: 'bg-emerald-500',
  yellow: 'bg-amber-500',
  red: 'bg-red-500',
}

export function SlaBadge({ percentRemaining, minutesRemaining, isPaused, status }: SlaBadgeProps) {
  const elapsed = 100 - percentRemaining
  return (
    <div className="flex items-center gap-2">
      {isPaused && <PauseIcon className="h-3 w-3 text-muted-foreground" />}
      <Progress value={elapsed} className="h-2 w-16" indicatorClassName={cn(statusColors[status])} />
      <span className="text-xs text-muted-foreground">
        {minutesRemaining > 0 ? formatTimeRemaining(minutesRemaining) : 'Estourado'}
      </span>
    </div>
  )
}
```

## Migrations Needed

### Migration 1: user_profiles.is_active
```sql
ALTER TABLE public.user_profiles
  ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;

CREATE INDEX idx_user_profiles_active ON public.user_profiles(organization_id, is_active);
```

### Migration 2: canned_templates
```sql
CREATE TABLE public.canned_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  name text NOT NULL,
  content text NOT NULL,
  category text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_canned_templates_tenant ON public.canned_templates(tenant_id);
ALTER TABLE public.canned_templates ENABLE ROW LEVEL SECURITY;

-- Agents + admins can read
CREATE POLICY "canned_templates_select_i9" ON public.canned_templates
  FOR SELECT TO authenticated USING ((SELECT public.is_i9_member()));
CREATE POLICY "canned_templates_select_tenant" ON public.canned_templates
  FOR SELECT TO authenticated USING (tenant_id = (SELECT public.requesting_org_id()));

-- Only admins can manage
CREATE POLICY "canned_templates_insert_admin" ON public.canned_templates
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));
CREATE POLICY "canned_templates_update_admin" ON public.canned_templates
  FOR UPDATE TO authenticated
  USING ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));
CREATE POLICY "canned_templates_delete_admin" ON public.canned_templates
  FOR DELETE TO authenticated
  USING ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));
```

### Migration 3: notification_settings + email_templates
```sql
CREATE TABLE public.notification_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  event_type text NOT NULL,
  email_enabled boolean NOT NULL DEFAULT true,
  in_app_enabled boolean NOT NULL DEFAULT true,
  UNIQUE(tenant_id, event_type)
);

ALTER TABLE public.notification_settings ENABLE ROW LEVEL SECURITY;

-- Read by tenant members, managed by admin
CREATE POLICY "notification_settings_select" ON public.notification_settings
  FOR SELECT TO authenticated USING (tenant_id = (SELECT public.requesting_org_id()));
CREATE POLICY "notification_settings_upsert_admin" ON public.notification_settings
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));
CREATE POLICY "notification_settings_update_admin" ON public.notification_settings
  FOR UPDATE TO authenticated
  USING ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));

-- Seed defaults for existing orgs
INSERT INTO public.notification_settings (tenant_id, event_type, email_enabled, in_app_enabled)
SELECT o.id, e.event_type, true, true
FROM public.organizations o
CROSS JOIN (VALUES ('ticket_created'), ('ticket_assigned'), ('ticket_replied'), ('ticket_resolved'), ('sla_warning'), ('sla_breached')) AS e(event_type)
ON CONFLICT (tenant_id, event_type) DO NOTHING;

-- Email templates (admin-customizable)
CREATE TABLE public.email_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  event_type text NOT NULL,
  subject text NOT NULL,
  body text NOT NULL,
  UNIQUE(tenant_id, event_type)
);

ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "email_templates_select" ON public.email_templates
  FOR SELECT TO authenticated USING (tenant_id = (SELECT public.requesting_org_id()));
CREATE POLICY "email_templates_upsert_admin" ON public.email_templates
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));
CREATE POLICY "email_templates_update_admin" ON public.email_templates
  FOR UPDATE TO authenticated
  USING ((SELECT public.requesting_user_role()) = 'admin' AND tenant_id = (SELECT public.requesting_org_id()));
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| REST API routes for mutations | next-safe-action server actions | Next.js 14+ | Direct RPC from client, type-safe, no API layer |
| Nodemailer + MJML | Resend + React Email | 2023-2024 | JSX-based email templates, better DX |
| Custom SLA cron scripts | pg_cron inside Supabase | Supabase native | No external scheduler needed |
| Manual form validation | zod + react-hook-form | Current standard | End-to-end type safety |

## Open Questions

1. **SLA Cron Business Hours Fix**
   - What we know: The `check_sla_breaches()` function uses wall-clock time, not business hours (confirmed blocker in STATE.md)
   - What's unclear: Whether to fix the SQL function directly or handle the adjustment in the application layer
   - Recommendation: Fix the SQL function to JOIN business_hours_config and skip checking tickets whose due_at is adjusted by non-working hours. More reliable than client-side compensation.

2. **Resend Sending Domain**
   - What we know: Resend requires domain verification for production sending
   - What's unclear: Which domain will be used (i9desk.com? Client's domain?)
   - Recommendation: Use `RESEND_FROM_EMAIL` env var. Default to `noreply@resend.dev` for development. Admin can configure the sending domain later.

3. **User Deactivation and Active Sessions**
   - What we know: Setting is_active=false in user_profiles does soft-delete
   - What's unclear: How to invalidate active sessions of deactivated users
   - Recommendation: Middleware already checks JWT claims. Add is_active check to middleware or the access_token hook. Simplest: just check is_active in middleware after role check -- if false, redirect to /login.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.0.18 + @testing-library/react 16.3.2 |
| Config file | vitest.config.ts |
| Quick run command | `npx vitest run --reporter=verbose` |
| Full suite command | `npx vitest run --reporter=verbose` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ADMN-01 | Admin CRUD users (create, list, edit, deactivate) | unit | `npx vitest run tests/admin/users.test.ts -t "user" --reporter=verbose` | No - Wave 0 |
| ADMN-02 | Admin assigns roles to users | unit | `npx vitest run tests/admin/users.test.ts -t "role" --reporter=verbose` | No - Wave 0 |
| ADMN-03 | Admin manages departments | unit | `npx vitest run tests/admin/departments.test.ts --reporter=verbose` | No - Wave 0 |
| ADMN-04 | Admin manages categories | unit | `npx vitest run tests/admin/categories.test.ts --reporter=verbose` | No - Wave 0 |
| SLA-01 | Create SLA policies with priority times | unit | `npx vitest run tests/sla/sla-policies.test.ts --reporter=verbose` | No - Wave 0 |
| SLA-02 | Configure business hours | unit | `npx vitest run tests/sla/business-hours.test.ts --reporter=verbose` | No - Wave 0 |
| SLA-03 | SLA badges display correctly | unit | `npx vitest run tests/sla/sla-calculator.test.ts --reporter=verbose` | No - Wave 0 |
| SLA-04 | SLA timer pauses outside business hours | unit | `npx vitest run tests/sla/sla-calculator.test.ts -t "business hours" --reporter=verbose` | No - Wave 0 |
| SETT-01 | Canned templates CRUD | unit | `npx vitest run tests/admin/templates.test.ts --reporter=verbose` | No - Wave 0 |
| SETT-02 | Notification settings matrix | unit | `npx vitest run tests/notifications/settings.test.ts --reporter=verbose` | No - Wave 0 |
| SETT-03 | Email notifications sent for events | unit | `npx vitest run tests/notifications/send-notification.test.ts --reporter=verbose` | No - Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run --reporter=verbose`
- **Per wave merge:** `npx vitest run --reporter=verbose`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `tests/admin/users.test.ts` -- covers ADMN-01, ADMN-02
- [ ] `tests/admin/departments.test.ts` -- covers ADMN-03
- [ ] `tests/admin/categories.test.ts` -- covers ADMN-04
- [ ] `tests/sla/sla-policies.test.ts` -- covers SLA-01
- [ ] `tests/sla/business-hours.test.ts` -- covers SLA-02
- [ ] `tests/sla/sla-calculator.test.ts` -- covers SLA-03, SLA-04
- [ ] `tests/admin/templates.test.ts` -- covers SETT-01
- [ ] `tests/notifications/settings.test.ts` -- covers SETT-02
- [ ] `tests/notifications/send-notification.test.ts` -- covers SETT-03
- [ ] `tests/helpers/supabase-mock.ts` -- shared Supabase mock fixtures
- [ ] `src/test/setup.ts` -- setup file (referenced in vitest config but may need creation)

## Sources

### Primary (HIGH confidence)
- Project codebase: migrations, existing actions, middleware, package.json -- direct inspection
- Supabase migrations: sla_engine, sla_breach_cron, core_tickets, user_profiles, audit_logs -- schema verified
- `createAdminClient()` in `src/lib/supabase/admin.ts` -- service_role pattern verified

### Secondary (MEDIUM confidence)
- [Supabase inviteUserByEmail docs](https://supabase.com/docs/reference/javascript/auth-admin-inviteuserbyemail) -- official API reference
- [Resend Next.js docs](https://resend.com/docs/send-with-nextjs) -- official sending guide

### Tertiary (LOW confidence)
- SLA business-hours calculation approach -- based on date-fns capabilities and common patterns, needs validation during implementation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all libraries already installed and in use
- Architecture: HIGH -- follows established project patterns (safe-action, RLS, route groups)
- Pitfalls: HIGH -- identified from direct codebase inspection and STATE.md blockers
- SLA calculator: MEDIUM -- business-hours-aware time calculation needs careful testing
- Email integration: MEDIUM -- Resend API straightforward but domain verification and template customization need runtime validation

**Research date:** 2026-03-10
**Valid until:** 2026-04-10 (stable stack, no fast-moving dependencies)
