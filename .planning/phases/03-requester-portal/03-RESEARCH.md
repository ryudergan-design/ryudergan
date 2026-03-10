# Phase 3: Requester Portal - Research

**Researched:** 2026-03-10
**Domain:** Next.js App Router portal UI, Supabase server actions, CSAT, KB search
**Confidence:** HIGH

## Summary

The requester portal is a simplified, header-based interface for the `solicitante` role. All foundational infrastructure already exists: middleware routing, Supabase auth with JWT claims, RLS policies on tickets/comments/history, CSAT ratings table, knowledge_articles with FTS, storage bucket for attachments, and complete TypeScript types. The primary work is building the UI layer (layout, pages, components) and server actions that wire everything together.

Two critical bugs were found in existing RLS policies that MUST be fixed before the portal can function: (1) the storage bucket RLS references `user_metadata.tenant_id` which is never populated, and (2) the knowledge_articles RLS references role names `'requester'`/`'agent'` instead of the actual `'solicitante'`/`'atendente'` values. Both are migration fixes.

**Primary recommendation:** Fix the two RLS bugs first (Wave 0), then build the portal layout + ticket CRUD + KB browsing + CSAT in a layered approach using existing shadcn components, next-safe-action for server actions, and the established Supabase patterns.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Layout: header fixo no topo + conteudo abaixo (sem sidebar)
- Header: logo I9 a esquerda, links de navegacao (Meus Tickets, Base de Conhecimento) no centro, avatar do usuario + dropdown (Minha Conta, Sair) a direita
- Navegacao por pagina (nao split view): lista e uma pagina, clicar num ticket navega para /portal/tickets/[id] como pagina completa. Botao voltar no detalhe
- Home do portal (/portal): dashboard leve com cards resumo (X abertos, X resolvidos) + tickets recentes + link para KB
- Pagina dedicada /portal/tickets/new (nao modal)
- Campos: titulo, descricao (textarea simples, sem rich text), categoria (select)
- Prioridade NAO selecionavel pelo solicitante -- todo ticket do portal comeca como 'Media'. Atendente ajusta depois
- Upload de anexos via drag-and-drop + botao de clip (mesmo padrao Phase 1)
- Apos criar: redireciona para detalhe do ticket recem-criado com toast de confirmacao
- Deflexao KB: ao digitar 3+ caracteres no titulo, dropdown de artigos sugeridos
- Detalhe do ticket: layout vertical com metadados no topo, timeline abaixo, composer na base
- Timeline mostra apenas mensagens publicas -- notas internas filtradas (is_internal = false)
- Ordem: mais antigo no topo, mais recente na base
- Composer: textarea simples + botao de clip para anexos + drag-and-drop
- Reopen: ticket 'Resolvido' permite resposta (status volta para 'Aberto'). Ticket 'Fechado' desabilita composer
- Lista: cards simples com titulo, badge de status colorido, data de criacao, ordenados por mais recente
- CSAT: banner no topo do detalhe para ticket 'Resolvido' sem avaliacao, 5 estrelas + comentario opcional, nao editavel depois
- KB no portal: pagina dedicada /portal/knowledge com categorias e busca

### Claude's Discretion
- Estilo visual exato dos cards de ticket na lista
- Loading states e skeletons
- Animacoes e transicoes
- Layout responsivo/mobile
- Estilo do dropdown de sugestoes KB
- Paginacao ou scroll infinito na lista de tickets
- Design da pagina de KB (grid de categorias, lista de artigos)

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| PORT-01 | Requester can create a new ticket with title, description, priority, and category | Server action using `createClient()`, insert into tickets with `priority: 'medium'` hardcoded, category_id nullable. Types in `src/types/tickets.ts` |
| PORT-02 | Requester can view list of their tickets with status and date | RLS policy `tickets_select_requester` already scopes by `requester_id = auth.uid()`. Query with joined category |
| PORT-03 | Requester can view ticket detail and reply to agent messages | Timeline uses `ticket_comments` filtered `is_internal = false` (RLS handles this). Comments insert via `comments_insert_auth` policy |
| PORT-04 | Requester can upload file attachments when creating or replying | Storage bucket `attachments` exists but RLS is BROKEN (uses wrong JWT path). Fix required. `react-dropzone` already installed |
| PORT-05 | Portal layout follows same visual style as Desk but simplified (2-column) | Header-based layout with shadcn components. Fonts Sora/DM Sans already configured |
| PORT-06 | Requester sees KB article suggestions when typing ticket title (deflection) | `search_knowledge_articles` RPC exists with Portuguese FTS. KB RLS BROKEN for solicitante role. Fix required |
| PORT-07 | Requester can browse and search Knowledge Base articles | Same RPC + browse by category. Depends on KB RLS fix |
| PORT-08 | Requester can rate resolved ticket with CSAT score (1-5) | `csat_ratings` table + RLS ready. Types `CsatRating`/`CsatSubmission` in `src/types/csat.ts` |
</phase_requirements>

## Standard Stack

### Core (already installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| next | 14.2.35 | App Router, Server Components, Server Actions | Project framework |
| @supabase/ssr | ^0.9.0 | Server-side Supabase client with cookie auth | Project auth pattern |
| zod | ^4.3.6 | Schema validation for server actions | Project validation |
| next-safe-action | ^8.1.8 | Type-safe server actions with middleware | Project pattern (though auth actions use raw `'use server'`) |
| react-dropzone | ^15.0.0 | File upload drag-and-drop | Already installed, matches PORT-04 |
| use-debounce | ^10.1.0 | Debounce KB suggestion search | Already installed |
| sonner | ^2.0.7 | Toast notifications | Already configured in root layout |
| lucide-react | ^0.577.0 | Icons | Project icon library |
| date-fns | ^4.1.0 | Date formatting | Already installed |

### shadcn/ui Components (already installed)
| Component | Purpose |
|-----------|---------|
| `card` | Ticket cards in list, dashboard summary cards |
| `badge` | Status/priority badges |
| `avatar` | User avatar in header dropdown |
| `button` | All buttons |
| `input` | Title field |
| `textarea` | Description, comment composer |
| `select` | Category picker |
| `dialog` | KB article preview modal |
| `skeleton` | Loading states |
| `dropdown-menu` | User avatar menu (Minha Conta, Sair) |
| `navigation-menu` | Header nav links |
| `separator` | Visual dividers |
| `scroll-area` | Timeline scroll |
| `form` | React Hook Form integration |

### No New Dependencies Needed
All libraries required are already installed. No `npm install` needed.

## Architecture Patterns

### Recommended Project Structure
```
src/app/(portal)/
  layout.tsx                    # Portal layout with header
  portal/
    page.tsx                    # Home: summary cards + recent tickets
    tickets/
      page.tsx                  # Ticket list
      new/
        page.tsx                # Create ticket form
      [id]/
        page.tsx                # Ticket detail + timeline + composer
    knowledge/
      page.tsx                  # KB browse/search
      [id]/
        page.tsx                # Article detail (or use dialog)

src/components/portal/
  portal-header.tsx             # Fixed header with nav, avatar dropdown
  ticket-card.tsx               # Card for ticket list
  ticket-form.tsx               # Create ticket form with KB deflection
  ticket-timeline.tsx           # Public-only timeline
  ticket-composer.tsx           # Reply textarea + attachments
  kb-suggestions.tsx            # Dropdown for title deflection
  csat-banner.tsx               # Rating banner on resolved tickets
  star-rating.tsx               # 5-star interactive component

src/lib/actions/portal/
  tickets.ts                    # createTicket, addReply, getMyTickets, getTicketDetail
  knowledge.ts                  # searchArticles, getArticle, browseByCategory
  csat.ts                       # submitRating, getRating
  attachments.ts                # uploadAttachment helper
```

### Pattern 1: Server Action with Auth Guard
**What:** Every portal server action must verify the user is authenticated and is a `solicitante`
**When to use:** All mutations (create ticket, add reply, submit CSAT)
**Example:**
```typescript
// src/lib/actions/portal/tickets.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import { redirect } from 'next/navigation'

export async function createTicket(input: { title: string; description: string; category_id?: string }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) throw new Error('Tenant not found')

  const { data, error } = await supabase
    .from('tickets')
    .insert({
      title: input.title,
      description: input.description,
      category_id: input.category_id || null,
      priority: 'medium', // hardcoded for portal
      requester_id: user.id,
      tenant_id: tenantId,
    })
    .select('id')
    .single()

  if (error) throw error
  redirect(`/portal/tickets/${data.id}`)
}
```

### Pattern 2: Server Component Data Fetching
**What:** Pages fetch data in Server Components, pass to Client Components for interactivity
**When to use:** Ticket list, ticket detail, KB browse
**Example:**
```typescript
// src/app/(portal)/portal/tickets/page.tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function TicketsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: tickets } = await supabase
    .from('tickets')
    .select('id, title, status, priority, created_at, category:categories(name, color)')
    .eq('requester_id', user.id)
    .order('created_at', { ascending: false })

  return <TicketList tickets={tickets ?? []} />
}
```

### Pattern 3: KB Deflection with Debounced Search
**What:** As user types ticket title (3+ chars), debounced RPC call to `search_knowledge_articles`
**When to use:** Ticket creation form
**Example:**
```typescript
// Client Component
'use client'
import { useDebouncedCallback } from 'use-debounce'
import { createClient } from '@/lib/supabase/client'

function useKbSuggestions(tenantId: string) {
  const [suggestions, setSuggestions] = useState<ArticleSearchResult[]>([])

  const search = useDebouncedCallback(async (query: string) => {
    if (query.length < 3) { setSuggestions([]); return }
    const supabase = createClient()
    const { data } = await supabase.rpc('search_knowledge_articles', {
      search_query: query,
      p_tenant_id: tenantId,
    })
    setSuggestions(data ?? [])
  }, 300)

  return { suggestions, search }
}
```

### Pattern 4: Reopen on Reply
**What:** When requester replies to a `resolved` ticket, status automatically changes to `open`
**When to use:** Comment submission on resolved tickets
**Example:**
```typescript
// In addReply server action
const { data: ticket } = await supabase
  .from('tickets')
  .select('status')
  .eq('id', ticketId)
  .single()

// Insert comment
await supabase.from('ticket_comments').insert({ ... })

// Auto-reopen if resolved
if (ticket?.status === 'resolved') {
  await supabase.from('tickets').update({ status: 'open' }).eq('id', ticketId)
}
```

### Anti-Patterns to Avoid
- **Client-side tenant resolution:** Always use `getTenantId()` server-side, never expose tenant logic to client
- **Rich text in portal:** Context explicitly says textarea simples, do NOT add Tiptap or markdown editor
- **Fetching all tickets then filtering:** Always use RLS + server-side queries, never fetch-then-filter on client
- **Showing internal comments:** RLS already filters `is_internal` for requesters, but double-check in UI code too
- **Letting requester set priority:** Hardcode `'medium'` in server action, do NOT expose priority field in form

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| File upload UX | Custom drag-drop | `react-dropzone` (installed) | Handles drag events, file validation, accessibility |
| Debounced search | setTimeout/clearTimeout | `use-debounce` hook (installed) | Handles cleanup, race conditions |
| Toast notifications | Custom toast system | `sonner` (configured) | Already in root layout, consistent with project |
| Form validation | Manual validation | `zod` + `react-hook-form` + `@hookform/resolvers` (installed) | Type-safe, consistent with project |
| Status badges | Custom colored spans | shadcn `Badge` + `TICKET_STATUSES` color map | Colors already defined in types |
| Date formatting | Manual date strings | `date-fns` with pt-BR locale | Consistent, handles edge cases |
| Star rating | Custom SVG stars | Build a simple `StarRating` component (~30 lines) | Too simple to need a library, but don't overcomplicate |

## Common Pitfalls

### Pitfall 1: Storage RLS Uses Wrong JWT Path (CRITICAL BUG)
**What goes wrong:** File uploads will fail for ALL users because the storage bucket RLS policies check `auth.jwt() -> 'user_metadata' ->> 'tenant_id'` which is never populated. The system uses `organization_id` from the access token hook, injected at the JWT root level.
**Why it happens:** Original migration was written before the tenant_id fix was discovered.
**How to avoid:** Create a migration to fix storage policies to use `(auth.jwt() -> 'app_metadata' ->> 'organization_id')` or better, use the existing `requesting_org_id()` helper. The exact JWT path depends on where the access token hook places `organization_id` -- verify by checking migration `00004_access_token_hook.sql`.
**Warning signs:** 403 errors on file upload, "new row violates row-level security policy" errors.

### Pitfall 2: Knowledge Base RLS Role Name Mismatch (CRITICAL BUG)
**What goes wrong:** The `knowledge_articles_select_requester` policy checks for `requesting_user_role() = 'requester'` but the actual role value is `'solicitante'`. Similarly, agent policies check for `'agent'` instead of `'atendente'`. No solicitante will ever see published KB articles.
**Why it happens:** Migration was written with English role names instead of the pt-BR role names used in `user_profiles.role`.
**How to avoid:** Create a migration to fix the RLS policies: replace `'requester'` with `'solicitante'` and `'agent'` with `'atendente'`.
**Warning signs:** Empty KB results for solicitantes, KB deflection returning nothing.

### Pitfall 3: category_id NOT NULL in Original Schema
**What goes wrong:** Ticket creation fails if no category is selected.
**Why it happens:** Original `core_tickets.sql` has `category_id uuid NOT NULL`, but migration `20260309000002` makes it nullable.
**How to avoid:** Ensure nullable migration is applied. In the form, category is optional. In the server action, pass `null` when no category selected.
**Warning signs:** "null value in column category_id violates not-null constraint" error.

### Pitfall 4: Forgetting Tenant Scoping in Queries
**What goes wrong:** Data leaks across tenants or empty results.
**Why it happens:** RLS handles most scoping, but some queries (like fetching categories for the select dropdown) need explicit tenant filtering.
**How to avoid:** Always pass `tenant_id` filter for lookup tables (categories). For tickets, RLS `requester_id = auth.uid()` handles scoping.
**Warning signs:** User sees categories from other organizations, or sees no categories.

### Pitfall 5: CSAT Double Submission
**What goes wrong:** User submits rating twice, gets unique constraint violation error.
**Why it happens:** No optimistic UI or proper error handling.
**How to avoid:** Check for existing rating before showing the banner. After submission, update UI immediately. Handle the unique constraint error gracefully with a toast.
**Warning signs:** 409/23505 error after clicking submit.

### Pitfall 6: Timeline Ordering and Internal Notes
**What goes wrong:** Internal notes leak to requester view, or timeline is in wrong order.
**Why it happens:** RLS filters `is_internal` for SELECT, but if using a union of comments + history, you need to merge and sort correctly.
**How to avoid:** For portal timeline, query comments WHERE `is_internal = false` explicitly (belt-and-suspenders with RLS). Merge with ticket_history events, sort by `created_at ASC`.
**Warning signs:** Requester seeing agent internal notes, or timeline showing newest first.

## Code Examples

### Portal Layout with Header
```typescript
// src/app/(portal)/layout.tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PortalHeader } from '@/components/portal/portal-header'

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('full_name, organization_id')
    .eq('user_id', user.id)
    .single()

  return (
    <div className="min-h-screen bg-background">
      <PortalHeader userName={profile?.full_name ?? user.email ?? ''} />
      <main className="container mx-auto px-4 py-6">
        {children}
      </main>
    </div>
  )
}
```

### CSAT Banner Component
```typescript
// src/components/portal/csat-banner.tsx
'use client'

import { useState } from 'react'
import { StarRating } from './star-rating'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { submitCsatRating } from '@/lib/actions/portal/csat'
import { toast } from 'sonner'

interface CsatBannerProps {
  ticketId: string
  existingRating?: { rating: number } | null
}

export function CsatBanner({ ticketId, existingRating }: CsatBannerProps) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(!!existingRating)

  if (submitted) {
    return (
      <div className="rounded-lg border bg-green-50 dark:bg-green-950 p-4 text-center">
        Obrigado pela avaliacao! Nota: {existingRating?.rating ?? rating}/5
      </div>
    )
  }

  async function handleSubmit() {
    const result = await submitCsatRating({ ticket_id: ticketId, rating, comment })
    if (result?.error) { toast.error(result.error); return }
    setSubmitted(true)
    toast.success('Avaliacao enviada!')
  }

  return (
    <div className="rounded-lg border bg-blue-50 dark:bg-blue-950 p-4">
      <p className="font-medium mb-2">Como foi o atendimento?</p>
      <StarRating value={rating} onChange={setRating} />
      {rating > 0 && (
        <>
          <Textarea
            placeholder="Comentario opcional..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="mt-2"
          />
          <Button onClick={handleSubmit} className="mt-2">Enviar avaliacao</Button>
        </>
      )}
    </div>
  )
}
```

### Upload Attachment Helper
```typescript
// src/lib/actions/portal/attachments.ts
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'

export async function uploadAttachment(file: File, ticketId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) throw new Error('Tenant not found')

  const path = `${tenantId}/${ticketId}/${Date.now()}_${file.name}`
  const { error } = await supabase.storage
    .from('attachments')
    .upload(path, file)

  if (error) throw error
  return path
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Pages Router API routes | App Router Server Actions | Next.js 13+ | Use `'use server'` functions, not API routes |
| `getServerSession` | `createClient()` + `getUser()` | @supabase/ssr | Direct server-side auth, no session helper needed |
| Client-side data fetching | Server Components | Next.js 13+ | Fetch in page.tsx, pass to client components |
| `user_metadata.tenant_id` | `getTenantId()` helper | Bug fix (current) | Always query user_profiles for organization_id |

## Open Questions

1. **Access token hook JWT structure**
   - What we know: Hook injects `organization_id` and `user_role` into JWT
   - What's unclear: Exact JSON path in the JWT (root level? under `app_metadata`?)
   - Recommendation: Read migration `00004_access_token_hook.sql` to determine exact path, then fix storage RLS accordingly

2. **KB articles existence**
   - What we know: Schema and RPC exist, FTS configured
   - What's unclear: Whether any published articles exist for testing deflection
   - Recommendation: Include seed data or test with empty state (show "Nenhum artigo encontrado")

3. **Storage upload from Server Action vs Client**
   - What we know: `react-dropzone` works client-side, but file upload to Supabase Storage can be done from either
   - What's unclear: Whether to upload client-side (direct to Supabase) or server-side (via server action)
   - Recommendation: Client-side upload using `supabase.storage.from('attachments').upload()` from browser client -- simpler, no need to serialize File through server action

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.0.18 + @testing-library/react 16.3.2 + jsdom 28.1.0 |
| Config file | Needs vitest.config.ts (not found in project root) |
| Quick run command | `npx vitest run --reporter=verbose` |
| Full suite command | `npm test` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| PORT-01 | Create ticket with hardcoded medium priority | unit | `npx vitest run src/__tests__/portal/create-ticket.test.ts -x` | No - Wave 0 |
| PORT-02 | List own tickets query | unit | `npx vitest run src/__tests__/portal/list-tickets.test.ts -x` | No - Wave 0 |
| PORT-03 | Reply to ticket, filter internal comments | unit | `npx vitest run src/__tests__/portal/reply-ticket.test.ts -x` | No - Wave 0 |
| PORT-04 | Upload attachment path construction | unit | `npx vitest run src/__tests__/portal/attachments.test.ts -x` | No - Wave 0 |
| PORT-05 | Portal layout renders header | unit | `npx vitest run src/__tests__/portal/layout.test.tsx -x` | No - Wave 0 |
| PORT-06 | KB deflection search triggers on 3+ chars | unit | `npx vitest run src/__tests__/portal/kb-suggestions.test.ts -x` | No - Wave 0 |
| PORT-07 | KB browse/search returns published articles | unit | `npx vitest run src/__tests__/portal/kb-browse.test.ts -x` | No - Wave 0 |
| PORT-08 | Submit CSAT rating, prevent double submission | unit | `npx vitest run src/__tests__/portal/csat.test.ts -x` | No - Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run src/__tests__/portal/ -x`
- **Per wave merge:** `npm test`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `vitest.config.ts` -- framework config (may exist but not found; verify)
- [ ] `src/__tests__/portal/` directory -- all test files for this phase
- [ ] `tests/helpers/supabase-mock.ts` -- shared Supabase mock fixtures (was deleted per git status)

## Sources

### Primary (HIGH confidence)
- Codebase inspection: `src/middleware.ts`, `src/types/tickets.ts`, `src/types/csat.ts`, `src/types/knowledge.ts`
- Codebase inspection: `supabase/migrations/20260305000001_core_tickets.sql` (RLS policies, schema)
- Codebase inspection: `supabase/migrations/20260306142738_knowledge_articles.sql` (FTS, RLS bug found)
- Codebase inspection: `supabase/migrations/20260305000002_attachments_bucket.sql` (Storage RLS bug found)
- Codebase inspection: `supabase/migrations/20260307000005_csat_ratings.sql` (CSAT schema + RLS)
- Codebase inspection: `supabase/migrations/20260309000002_category_id_nullable.sql` (nullable fix)
- Codebase inspection: `package.json` (all deps verified installed)

### Secondary (MEDIUM confidence)
- CONTEXT.md decisions (locked by user discussion)
- MEMORY.md project context (established patterns)

### Tertiary (LOW confidence)
- Storage upload approach (client vs server) -- recommendation based on common patterns, needs validation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - all packages verified in package.json, no new deps needed
- Architecture: HIGH - follows established App Router + Supabase patterns already in codebase
- Pitfalls: HIGH - two critical RLS bugs verified by reading actual SQL migrations
- CSAT: HIGH - table, types, and RLS all verified in codebase
- KB search: HIGH - RPC function verified, but RLS role names are wrong (documented as pitfall)

**Research date:** 2026-03-10
**Valid until:** 2026-04-10 (stable stack, no fast-moving dependencies)
