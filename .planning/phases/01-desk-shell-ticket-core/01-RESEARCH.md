# Phase 1: Desk Shell & Ticket Core - Research

**Researched:** 2026-03-09
**Domain:** Helpdesk agent workspace — 4-column layout, ticket CRUD, rich text composer, timeline, file uploads
**Confidence:** HIGH

## Summary

Phase 1 builds the core Desk experience: a 4-column resizable layout (icon sidebar, views panel, ticket list, ticket detail), ticket creation/management, a Tiptap-based rich text composer with public/internal comment modes, a chronological timeline mixing comments and events, and drag-and-drop file uploads to Supabase Storage.

The project already has a solid foundation: DB schema with RLS (tickets, ticket_comments, ticket_history, departments, categories), Supabase auth with JWT claims, shadcn/ui components including `resizable` (react-resizable-panels v4), middleware with role routing, TypeScript types for the ticket domain, and a Storage bucket for attachments. The main gaps are the Desk UI itself (no layout exists yet), the Tiptap editor (not installed), and fixing the Storage RLS policies which reference a broken `user_metadata.tenant_id` path.

**Primary recommendation:** Build the 4-column shell first as the container, then ticket list/detail, then composer (Tiptap), then timeline, then file uploads. Fix the Storage RLS and getTenantId optimization early as they are cross-cutting blockers.

<user_constraints>

## User Constraints (from CONTEXT.md)

### Locked Decisions
- Layout 4 Colunas: Sidebar de icones fixa e estreita (~60px), fundo navy permanente, paineis internos (views ~220px, lista ~350px, detalhe flex-1) com resize livre via drag handles — usar componente shadcn `resizable`
- Clique num ticket na lista carrega detalhe na coluna 4 sem navegacao de pagina (shallow routing para /desk/tickets/[id])
- Quando nenhum ticket selecionado, painel de detalhe mostra KPIs rapidos
- Topbar com: logo I9 Desk a esquerda, campo de busca global no centro, botao "+ Novo Ticket" e avatar do usuario a direita
- Painel de Views mostra views padrao com contadores: Meus Tickets, Atrasados, Alta Prioridade, Nao Atribuidos, Todos
- Editor Tiptap (baseado em ProseMirror) — headless, estilizado com Tailwind, suporte a markdown shortcuts
- Alternancia entre resposta publica e nota interna via abas no topo do composer ("Resposta" e "Nota Interna")
- Nota interna muda fundo do composer para amarelo claro (estilo Zendesk)
- Campos To/Cc aparecem somente na aba "Resposta"
- Templates/respostas prontas: botao na toolbar abre popover com lista buscavel de templates
- Toolbar de formatacao: bold, italic, underline, imagem, anexo, codigo, template
- Draft auto-save com indicador "Rascunho salvo"
- Timeline cronologica misturada: comentarios e eventos na mesma timeline
- Ordem: mais antigo no topo, mais recente na base. Composer fica abaixo da timeline
- Anexos como cards com preview: imagens mostram thumbnail inline
- Entradas da timeline podem ser colapsadas/expandidas
- Botao "+ Novo" no topbar abre modal/dialog com formulario
- Sidebar de Propriedades do Ticket posicionada a direita do detalhe (~280px), dentro da coluna 4
- Drag-and-drop sobre o composer ativa zona de drop visual + botao de clip na toolbar
- Imagens aparecem inline no editor Tiptap, outros arquivos como chips removiveis

### Claude's Discretion
- Responsividade mobile/tablet — colapso progressivo
- Loading skeletons e estados de carregamento
- Espacamento e tipografia exatos
- Tratamento de erros
- Animacoes e transicoes

### Deferred Ideas (OUT OF SCOPE)
None — discussion stayed within phase scope

</user_constraints>

<phase_requirements>

## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| DESK-01 | Agent sees 4-column layout: icon sidebar, views panel, ticket list, ticket detail | react-resizable-panels v4 + shadcn `resizable` already installed |
| DESK-02 | Agent can resize panels via drag handles | ResizableHandle with `withHandle` prop |
| DESK-03 | Agent clicks ticket to load detail without page navigation | window.history.pushState for shallow routing in Next.js 14 App Router |
| DESK-04 | Topbar shows logo, global search, create button, user avatar | Standard layout component; search field is placeholder in Phase 1 |
| DESK-05 | Icon sidebar highlights active section with blue indicator | CSS active state on sidebar nav items |
| TICK-01 | Create ticket with title, description, priority, category | Existing DB schema + next-safe-action + react-hook-form + zod |
| TICK-02 | Change ticket status | DB trigger logs changes to ticket_history automatically |
| TICK-03 | Assign ticket to self or another agent | Query user_profiles for agents/admins in tenant |
| TICK-04 | Set ticket priority with colored indicators | TICKET_PRIORITIES const with color classes already defined |
| TICK-05 | Set category and department | Existing categories/departments tables with RLS |
| TICK-06 | Set due date via date picker | shadcn `calendar` + `popover` already available |
| TICK-07 | Add/remove tags with autocomplete | tickets.tags text[] column exists; build autocomplete UI |
| TICK-08 | Link related tickets | Needs a `ticket_relations` join table (new migration) |
| TICK-09 | Ticket list shows title, ID, status badge, priority icon, assignee avatar, date | Use TicketRow type from agent.ts |
| COMP-01 | Write public reply | Tiptap editor with is_internal=false on ticket_comments |
| COMP-02 | Write internal comment | Tiptap editor with is_internal=true, yellow background |
| COMP-03 | Rich text toolbar | Tiptap extensions: StarterKit, Underline, Image, CodeBlock, Placeholder |
| COMP-04 | To/Cc recipients | UI-only fields in composer; email sending is Phase 5 |
| COMP-05 | Insert canned response templates | shadcn `command` popover searching system_settings or templates table |
| COMP-06 | Draft auto-save | localStorage or DB-backed with debounce |
| COMP-07 | "Draft Saved" indicator | UI state synced with auto-save debounce |
| TIME-01 | Chronological timeline of comments and status changes | Merge ticket_comments + ticket_history, sort by created_at |
| TIME-02 | Each entry shows author avatar, name, date, content | JoinedUser type already defined for author joins |
| TIME-03 | Attachments display as cards with filename, icon, download | AttachmentMeta type exists; parse attachment_paths |
| TIME-04 | Timeline entries collapsible/expandable | shadcn `collapsible` component |
| TIME-05 | Internal comments visually distinct | Yellow background + lock icon for is_internal=true |
| FILE-01 | Upload via drag-and-drop or file picker | react-dropzone already installed; Tiptap drop handler |
| FILE-02 | Images display inline in composer | @tiptap/extension-image with custom upload handler |
| FILE-03 | Files stored in Supabase Storage scoped by tenant | Bucket exists but RLS policies need fixing (use JWT organization_id not user_metadata.tenant_id) |

</phase_requirements>

## Standard Stack

### Core (Already Installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 14.2.35 | App Router framework | Project standard |
| react | ^18 | UI library | Project standard |
| react-resizable-panels | ^4.7.1 | Resizable panel layout | Powers shadcn `resizable` component |
| react-hook-form | ^7.71.2 | Form state management | Project standard |
| @hookform/resolvers | ^5.2.2 | Zod resolver for RHF | Project standard |
| zod | ^4.3.6 | Schema validation | Project standard |
| next-safe-action | ^8.1.8 | Type-safe server actions | Project standard |
| react-dropzone | ^15.0.0 | File drag-and-drop | Already installed |
| lucide-react | ^0.577.0 | Icons | Project standard |
| date-fns | ^4.1.0 | Date formatting | Project standard |
| sonner | ^2.0.7 | Toast notifications | Already configured in layout |
| use-debounce | ^10.1.0 | Debounce hook for draft auto-save | Already installed |

### New Dependencies (Must Install)
| Library | Version | Purpose | Why |
|---------|---------|---------|-----|
| @tiptap/react | ^2.x (latest v2) | Headless rich text editor for React | User locked decision for composer |
| @tiptap/pm | ^2.x | ProseMirror dependencies | Required peer dep for Tiptap |
| @tiptap/starter-kit | ^2.x | Core extensions bundle (bold, italic, lists, code, etc.) | Base formatting |
| @tiptap/extension-underline | ^2.x | Underline mark | Required by COMP-03 toolbar spec |
| @tiptap/extension-image | ^2.x | Inline image node | Required by FILE-02 and COMP-03 |
| @tiptap/extension-placeholder | ^2.x | Placeholder text | UX polish for empty editor |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Tiptap | @uiw/react-md-editor (installed) | Already installed but markdown-only, no rich text toolbar, no inline images. Tiptap is locked decision. |
| localStorage drafts | DB-backed drafts table | DB is better for cross-device but adds complexity. localStorage sufficient for Phase 1 MVP. |

**Installation:**
```bash
npm install @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-underline @tiptap/extension-image @tiptap/extension-placeholder
```

## Architecture Patterns

### Recommended Project Structure
```
src/app/(desk)/
  desk/
    layout.tsx              # Desk shell: topbar + 4-column resizable layout
    page.tsx                # Main desk page (renders layout with panels)
    _components/
      desk-shell.tsx        # Client component: ResizablePanelGroup with 4 panels
      topbar.tsx            # Logo, search placeholder, "+ Novo Ticket", user avatar
      icon-sidebar.tsx      # Navy sidebar with icon nav items
      views-panel.tsx       # Default views with counters
      ticket-list.tsx       # Scrollable ticket list with TicketRow cards
      ticket-list-item.tsx  # Individual ticket card in list
      ticket-detail.tsx     # Full ticket detail view (timeline + sidebar)
      ticket-sidebar.tsx    # Properties sidebar (status, priority, assignee, etc.)
      empty-state.tsx       # KPI cards when no ticket selected
      create-ticket-modal.tsx  # Dialog for new ticket creation

src/components/composer/
  composer.tsx              # Main composer component with tabs
  tiptap-editor.tsx         # Tiptap useEditor + EditorContent wrapper
  composer-toolbar.tsx      # Formatting toolbar buttons
  template-picker.tsx       # Command popover for canned responses
  draft-indicator.tsx       # "Rascunho salvo" indicator

src/components/timeline/
  timeline.tsx              # Timeline container (merges comments + events)
  timeline-comment.tsx      # Comment entry (public or internal)
  timeline-event.tsx        # Compact event entry (status change, etc.)
  attachment-card.tsx       # File attachment display card

src/lib/actions/
  ticket-actions.ts         # Server actions: createTicket, updateTicket, assignTicket
  comment-actions.ts        # Server actions: addComment (public/internal)
  upload-actions.ts         # Server actions: uploadAttachment, deleteAttachment

src/lib/queries/
  ticket-queries.ts         # Supabase queries: getTickets, getTicketDetail, getTimeline

src/types/
  tickets.ts               # Already exists — extend as needed
  agent.ts                 # Already exists — TicketRow, TicketDetail types
```

### Pattern 1: Shallow Routing for Ticket Selection
**What:** When agent clicks a ticket in the list, update the URL to `/desk/tickets/[id]` without a page navigation, load detail in column 4.
**When to use:** Any master-detail pattern in the App Router.
**Example:**
```typescript
// In ticket-list-item.tsx (client component)
'use client'

function onSelectTicket(ticketId: string) {
  // Update URL without page reload — integrates with Next.js App Router
  window.history.pushState(null, '', `/desk/tickets/${ticketId}`)
  setSelectedTicketId(ticketId)
}
```

### Pattern 2: Tiptap Editor with Next.js
**What:** Headless rich text editor as a client component with `immediatelyRender: false` for SSR safety.
**When to use:** Any rich text input in the application.
**Example:**
```typescript
'use client'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import Image from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'

export function TiptapEditor({ content, onChange }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Image.configure({ inline: true }),
      Placeholder.configure({ placeholder: 'Escreva sua resposta...' }),
    ],
    content,
    immediatelyRender: false, // CRITICAL for Next.js SSR
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })
  return <EditorContent editor={editor} className="prose max-w-none" />
}
```

### Pattern 3: Timeline Merge (Comments + History Events)
**What:** Fetch comments and history separately, merge into a single sorted array using discriminated union types.
**When to use:** Any mixed timeline display.
**Example:**
```typescript
import type { TimelineEntry, TimelineComment, TimelineEvent } from '@/types/tickets'

function buildTimeline(
  comments: TicketComment[],
  history: TicketHistoryEntry[]
): TimelineEntry[] {
  const commentEntries: TimelineComment[] = comments.map(c => ({ type: 'comment', ...c }))
  const eventEntries: TimelineEvent[] = history.map(h => ({ type: 'event', ...h }))
  return [...commentEntries, ...eventEntries]
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
}
```

### Pattern 4: Server Actions with next-safe-action
**What:** Type-safe server actions with Zod validation, tenant scoping, and error handling.
**When to use:** All mutations (create ticket, add comment, upload file, update properties).
**Example:**
```typescript
'use server'
import { actionClient } from '@/lib/safe-action'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'

const createTicketSchema = z.object({
  title: z.string().min(1),
  description: z.string(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  category_id: z.string().uuid().optional(),
})

export const createTicket = actionClient
  .schema(createTicketSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    // ... insert with tenant_id from JWT or getTenantId helper
  })
```

### Pattern 5: Supabase Storage Upload with Tenant Scoping
**What:** Upload files to `attachments/{tenant_id}/{ticket_id}/{filename}` path in Supabase Storage.
**When to use:** Any file upload in the application.
**Example:**
```typescript
async function uploadFile(
  supabase: SupabaseClient,
  tenantId: string,
  ticketId: string,
  file: File
): Promise<string> {
  const path = `${tenantId}/${ticketId}/${Date.now()}_${file.name}`
  const { error } = await supabase.storage
    .from('attachments')
    .upload(path, file, { contentType: file.type })
  if (error) throw error
  return path
}
```

### Anti-Patterns to Avoid
- **DO NOT use `useRouter().push()` for ticket selection:** This triggers a full page navigation in the App Router. Use `window.history.pushState()` for shallow routing within the desk shell.
- **DO NOT render Tiptap on the server:** Always use `'use client'` and set `immediatelyRender: false`. Tiptap uses DOM APIs that crash during SSR.
- **DO NOT query user_profiles for tenant_id on every request:** The JWT access token already contains `organization_id` via the access token hook. Optimize `getTenantId` to decode the JWT first, fallback to DB query only if needed.
- **DO NOT use `user_metadata.tenant_id` for Storage RLS:** This field was never populated. The existing Storage RLS policies reference it and are broken. Must fix to use `auth.jwt() -> 'app_metadata' ->> 'organization_id'` or the custom JWT claim.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Resizable panels | Custom CSS resize handles | `react-resizable-panels` via shadcn `resizable` | Handles min/max sizes, keyboard a11y, persistence, edge cases |
| Rich text editing | Custom contentEditable | Tiptap with StarterKit | ProseMirror handles cursor, selection, undo/redo, paste normalization |
| File drag-and-drop | Custom drag event handlers | `react-dropzone` | Handles browser differences, file type validation, multiple files |
| Form validation | Manual validation logic | `react-hook-form` + `zod` | Handles dirty tracking, error display, async validation |
| Date formatting | Manual date string manipulation | `date-fns` | Locale-aware, handles timezone edge cases |
| Toast notifications | Custom toast system | `sonner` (already configured) | Stacking, auto-dismiss, action buttons |
| Debouncing | Custom setTimeout/clearTimeout | `use-debounce` (already installed) | Handles cleanup, leading/trailing edge, max wait |

**Key insight:** This phase is primarily UI-heavy. Every interactive widget (resizable panels, rich text, drag-drop, date pickers) has battle-tested libraries already installed or specified. Building custom versions would be a massive time sink with inferior accessibility and edge case handling.

## Common Pitfalls

### Pitfall 1: Tiptap SSR Crash
**What goes wrong:** `ReferenceError: document is not defined` during server rendering.
**Why it happens:** Tiptap uses ProseMirror which relies on DOM APIs.
**How to avoid:** Always use `'use client'` directive. Set `immediatelyRender: false` in `useEditor()` options. Never import Tiptap in server components.
**Warning signs:** Build errors or hydration mismatches related to editor content.

### Pitfall 2: Broken Storage RLS Policies
**What goes wrong:** File uploads fail silently or return permission errors.
**Why it happens:** The existing `attachments_bucket.sql` migration references `auth.jwt() -> 'user_metadata' ->> 'tenant_id'` which was never populated. The JWT hook injects `organization_id` at the top level of the JWT claims, not under `user_metadata`.
**How to avoid:** Create a new migration to fix Storage RLS policies. Use `(auth.jwt() ->> 'organization_id')` to match how the access token hook injects the claim.
**Warning signs:** 403 errors on storage uploads/downloads despite being authenticated.

### Pitfall 3: getTenantId DB Round-Trip
**What goes wrong:** Every server action makes an extra DB query to get the tenant ID.
**Why it happens:** `getTenantId()` queries `user_profiles` instead of reading the JWT.
**How to avoid:** Optimize to decode the JWT access token first (it already has `organization_id` from the hook). Fall back to DB only if JWT claim is missing.
**Warning signs:** Slow server action responses, excessive Supabase API calls.

### Pitfall 4: react-resizable-panels v4 API Changes
**What goes wrong:** Using old v3 API names that no longer exist.
**Why it happens:** The project has `react-resizable-panels@^4.7.1` but the shadcn resizable component file already uses the v4 API (Group/Panel/Separator mapped to ResizablePanelGroup/ResizablePanel/ResizableHandle).
**How to avoid:** The existing `src/components/ui/resizable.tsx` already wraps v4 correctly. Use the shadcn wrapper components, not raw imports.
**Warning signs:** TypeScript errors about missing exports.

### Pitfall 5: Timeline N+1 Query
**What goes wrong:** Loading a ticket with many comments causes dozens of individual author queries.
**Why it happens:** Fetching comments without joining user_profiles.
**How to avoid:** Always use `.select('*, author:user_profiles!author_id(full_name, avatar_url)')` to join author info in a single query.
**Warning signs:** Slow ticket detail loading, many Supabase requests in network tab.

### Pitfall 6: category_id NOT NULL (Fixed)
**What goes wrong:** Ticket creation fails when no categories exist for a new tenant.
**Why it happens:** Original schema had `category_id uuid NOT NULL`.
**How to avoid:** Migration `20260309000002_category_id_nullable.sql` already applied making it nullable. Ensure the create ticket form treats category as optional.
**Warning signs:** Insert errors on new tenants.

### Pitfall 7: Draft Auto-Save Race Conditions
**What goes wrong:** Old draft content overwrites newer content when save calls overlap.
**Why it happens:** Multiple debounced saves firing concurrently.
**How to avoid:** Use the `useDebouncedCallback` from `use-debounce` with a single save function. Include a version/timestamp to detect stale saves. localStorage is simpler and sufficient for Phase 1.
**Warning signs:** Content jumping backwards while typing.

## Code Examples

### Desk Shell Layout with Resizable Panels
```typescript
// Source: shadcn resizable docs + project's resizable.tsx
'use client'
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'

export function DeskShell() {
  return (
    <div className="flex h-screen">
      {/* Column 1: Icon sidebar - fixed width, not resizable */}
      <IconSidebar />

      {/* Columns 2-4: Resizable panel group */}
      <ResizablePanelGroup direction="horizontal" className="flex-1">
        {/* Column 2: Views panel */}
        <ResizablePanel defaultSize={15} minSize={10} maxSize={25}>
          <ViewsPanel />
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Column 3: Ticket list */}
        <ResizablePanel defaultSize={25} minSize={15} maxSize={40}>
          <TicketList />
        </ResizablePanel>

        <ResizableHandle withHandle />

        {/* Column 4: Ticket detail + properties sidebar */}
        <ResizablePanel defaultSize={60}>
          <TicketDetail />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
```

### Supabase Ticket Query with Joins
```typescript
// Source: Supabase JS docs + project DB schema
async function getTickets(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from('tickets')
    .select(`
      id, title, status, priority, created_at, updated_at, tags, due_at,
      category:categories(name, color),
      requester:user_profiles!requester_id(full_name, avatar_url),
      assignee:user_profiles!assigned_to(full_name, avatar_url)
    `)
    .order('created_at', { ascending: false })
  return { data, error }
}
```

### Ticket Detail with Timeline
```typescript
// Source: project types + Supabase query pattern
async function getTicketDetail(supabase: SupabaseClient, ticketId: string) {
  const [ticketResult, commentsResult, historyResult] = await Promise.all([
    supabase.from('tickets').select(`
      *, category:categories(name, color),
      requester:user_profiles!requester_id(full_name, avatar_url),
      assignee:user_profiles!assigned_to(full_name, avatar_url)
    `).eq('id', ticketId).single(),

    supabase.from('ticket_comments').select(`
      *, author:user_profiles!author_id(full_name, avatar_url)
    `).eq('ticket_id', ticketId).order('created_at', { ascending: true }),

    supabase.from('ticket_history').select(`
      *, actor:user_profiles!actor_id(full_name, avatar_url)
    `).eq('ticket_id', ticketId).order('created_at', { ascending: true }),
  ])

  return {
    ticket: ticketResult.data,
    comments: commentsResult.data ?? [],
    history: historyResult.data ?? [],
  }
}
```

### Fixed Storage RLS Policy
```sql
-- Fix: Use organization_id from JWT claims (injected by access token hook)
-- instead of user_metadata.tenant_id (never populated)

DROP POLICY IF EXISTS "Tenant users can upload attachments" ON storage.objects;
CREATE POLICY "Tenant users can upload attachments"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() ->> 'organization_id')
);

DROP POLICY IF EXISTS "Tenant users can read own attachments" ON storage.objects;
CREATE POLICY "Tenant users can read own attachments"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() ->> 'organization_id')
);

DROP POLICY IF EXISTS "Tenant users can delete own attachments" ON storage.objects;
CREATE POLICY "Tenant users can delete own attachments"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'attachments' AND
  (storage.foldername(name))[1] = (auth.jwt() ->> 'organization_id')
);
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| react-resizable-panels v3 (PanelGroup, PanelResizeHandle) | v4 (Group/Panel/Separator → orientation prop) | 2025 | shadcn wrapper already adapted |
| Next.js Pages Router `router.push(url, undefined, { shallow: true })` | App Router `window.history.pushState()` | Next.js 13+ | No built-in shallow routing API; use native pushState |
| Tiptap v1 | Tiptap v2 (current stable) | 2023 | Modular extension system, headless architecture |
| contentEditable + execCommand | ProseMirror/Tiptap schema-based editing | Industry standard | Predictable document model, collaborative-ready |

**Deprecated/outdated:**
- `@uiw/react-md-editor` is installed but should NOT be used for the composer. Tiptap is the locked decision. The md-editor may remain for Knowledge Base editing in Phase 4.

## New Migration Needed

### ticket_relations Table (for TICK-08)
The requirement to link related tickets needs a join table that does not yet exist in the schema:

```sql
CREATE TABLE public.ticket_relations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  related_ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  relation_type text NOT NULL DEFAULT 'related'
    CHECK (relation_type IN ('related', 'blocks', 'blocked_by', 'duplicate')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(ticket_id, related_ticket_id)
);
ALTER TABLE public.ticket_relations ENABLE ROW LEVEL SECURITY;
-- RLS: same visibility as tickets
```

### Templates/Canned Responses Source
COMP-05 requires canned response templates. The `system_settings` table exists (migration `20260307000003`), and there may be a templates table from deleted code. If not, templates can be stored as JSON in system_settings or a dedicated `response_templates` table scoped by tenant.

## Open Questions

1. **Templates table existence**
   - What we know: Migration `20260307000003_system_settings.sql` exists. Previous code had templates features (now deleted).
   - What's unclear: Whether a dedicated templates table survived or needs re-creation.
   - Recommendation: Check the migration. If no templates table, create one or use system_settings with a `key='response_templates'` row.

2. **JWT claim path for organization_id**
   - What we know: Access token hook injects `organization_id` into JWT. RLS helpers use `requesting_org_id()`. Storage RLS uses broken `user_metadata.tenant_id`.
   - What's unclear: Exact JSON path in the JWT (top-level `organization_id` or nested under `app_metadata`).
   - Recommendation: Inspect a real JWT token from the running app to confirm the exact path before writing the Storage RLS fix.

3. **Views counters query strategy**
   - What we know: Views panel needs badge counters (Meus Tickets, Atrasados, etc.).
   - What's unclear: Whether to use separate count queries or a single RPC returning all counts.
   - Recommendation: Single RPC function `get_view_counts(org_id uuid, user_id uuid)` returning all counts in one round-trip. Alternatively, use `.select('id', { count: 'exact', head: true })` for each view.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 + @testing-library/react 16.3.2 |
| Config file | `vitest.config.ts` (exists) |
| Quick run command | `npx vitest run --reporter=verbose` |
| Full suite command | `npx vitest run --reporter=verbose` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| TICK-01 | Create ticket with required fields | unit | `npx vitest run tests/tickets/create-ticket.test.ts -t "create" -x` | No - Wave 0 |
| TICK-02 | Change ticket status | unit | `npx vitest run tests/tickets/update-status.test.ts -x` | No - Wave 0 |
| COMP-01 | Add public comment | unit | `npx vitest run tests/composer/add-comment.test.ts -x` | No - Wave 0 |
| COMP-02 | Add internal comment | unit | `npx vitest run tests/composer/add-comment.test.ts -t "internal" -x` | No - Wave 0 |
| COMP-06 | Draft auto-save | unit | `npx vitest run tests/composer/draft-save.test.ts -x` | No - Wave 0 |
| FILE-03 | Upload to tenant-scoped storage | unit | `npx vitest run tests/storage/upload.test.ts -x` | No - Wave 0 |
| TIME-01 | Timeline merges comments + events | unit | `npx vitest run tests/timeline/build-timeline.test.ts -x` | No - Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run --reporter=verbose`
- **Per wave merge:** `npx vitest run --reporter=verbose`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `tests/setup.ts` — shared test setup (referenced in vitest.config but file was deleted)
- [ ] `src/test/setup.ts` — shared test setup (referenced in vitest.config but file was deleted)
- [ ] `tests/tickets/create-ticket.test.ts` — covers TICK-01
- [ ] `tests/tickets/update-status.test.ts` — covers TICK-02
- [ ] `tests/composer/add-comment.test.ts` — covers COMP-01, COMP-02
- [ ] `tests/composer/draft-save.test.ts` — covers COMP-06
- [ ] `tests/storage/upload.test.ts` — covers FILE-03
- [ ] `tests/timeline/build-timeline.test.ts` — covers TIME-01
- [ ] `tests/helpers/supabase-mock.ts` — shared Supabase mock utilities

## Sources

### Primary (HIGH confidence)
- Project codebase: `package.json`, `tsconfig.json`, `src/types/tickets.ts`, `src/types/agent.ts`, DB migrations, middleware, Supabase clients — direct file reads
- [Tiptap Next.js Install Docs](https://tiptap.dev/docs/editor/getting-started/install/nextjs) — `immediatelyRender: false` requirement
- [shadcn/ui Resizable Docs](https://ui.shadcn.com/docs/components/radix/resizable) — react-resizable-panels wrapper

### Secondary (MEDIUM confidence)
- [Next.js App Router Shallow Routing](https://nextjs.org/docs/pages/building-your-application/routing/linking-and-navigating) — window.history.pushState integration with App Router
- [Tiptap Extensions](https://tiptap.dev/docs/editor/extensions/nodes/image) — Image, Underline, Placeholder extension APIs

### Tertiary (LOW confidence)
- Storage RLS JWT path: Need to verify exact `organization_id` location in JWT token by inspecting a real token from the running app

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all libraries verified in package.json, versions confirmed
- Architecture: HIGH - DB schema, types, auth flow all verified from codebase
- Pitfalls: HIGH - Storage RLS bug confirmed by reading migration code; getTenantId issue documented in STATE.md
- Tiptap integration: MEDIUM - API verified via official docs but not yet tested in this project

**Research date:** 2026-03-09
**Valid until:** 2026-04-09 (stable stack, no fast-moving dependencies)
