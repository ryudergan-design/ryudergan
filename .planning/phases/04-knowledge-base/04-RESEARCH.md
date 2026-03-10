# Phase 4: Knowledge Base - Research

**Researched:** 2026-03-10
**Domain:** Rich text editing, CRUD articles, Portuguese FTS, ticket-to-KB conversion
**Confidence:** HIGH

## Summary

Phase 4 builds the agent-facing Knowledge Base management system. Agents and admins create, edit, and publish KB articles via a Tiptap rich text editor with auto-save. Articles are organized by categories, searchable via Portuguese FTS (already configured in the database), and can be created from ticket conversations via an "Add to KB" action.

The database schema (`knowledge_articles` table) already exists with FTS, RLS policies, search RPC, and view counting. The types (`KnowledgeArticle`, `CreateArticleInput`, etc.) are also defined. The main work is: (1) installing and configuring Tiptap editor, (2) building the article CRUD pages under `/desk/knowledge`, (3) building the article editor page, (4) adding the ticket-to-KB conversion flow, and (5) a small migration to add `source_ticket_id` to `knowledge_articles`.

**Primary recommendation:** Use Tiptap with StarterKit + Heading + Image + Placeholder extensions. Store content as HTML string (the `content text` column already exists). Use `@tanstack/react-table` (already installed) for the sortable articles table. Implement auto-save with `use-debounce` (already installed) hooked to Tiptap's `onUpdate`.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Editor page at `/desk/knowledge/[id]/edit` -- full-width, outside 4-column Desk layout
- Tiptap editor with sidebar of properties (category, status, author, views, date)
- Title editable inline Notion-style (large text at top of editor, no separate field)
- Toolbar: bold, italic, underline, image, attachment, code + headings (H1, H2, H3)
- Auto-save with "Salvo" / "Salvando..." indicator in header; no manual save button
- "Visualizar" button in header opens read-only preview as requester would see
- "Adicionar ao KB" button in ticket detail's actions menu (...)
- Article created via "Add to KB" keeps visible link to source ticket in sidebar ("Criado a partir do ticket #123")
- Route `/desk/knowledge` -- separate page outside 4-column layout
- Main page: table with columns (titulo, categoria, status, autor, data, views)
- Table sortable by column, search via FTS Portuguese, filter by status (draft/published)
- "+ Novo Artigo" button in header
- Click article opens read-only view first, "Editar" button leads to editor
- Category required to publish (draft can be without category, category_id already nullable)
- Badge colors: green "Publicado", gray "Rascunho"
- Unpublished articles show "Artigo indisponivel" page to requesters
- Both atendentes and admins can publish (no role distinction)

### Claude's Discretion
- Ticket-to-KB conversion flow (pre-fill vs select messages) -- RECOMMENDATION: Pre-fill with concatenated public comments, let agent edit
- Navigation after "Add to KB" (redirect vs new tab) -- RECOMMENDATION: Redirect to editor with toast "Artigo criado a partir do ticket #123"
- Publish mechanism (toggle sidebar vs button header) -- RECOMMENDATION: Toggle switch in sidebar properties panel
- Loading states and skeletons
- Animations and transitions
- Responsive/mobile layout
- Pagination or infinite scroll for articles table -- RECOMMENDATION: Client-side pagination via @tanstack/react-table (unlikely to exceed hundreds of articles per tenant)

### Deferred Ideas (OUT OF SCOPE)
None
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| KB-01 | Agent can create KB articles with title, content (rich text), and category | Tiptap editor setup, server actions with next-safe-action, knowledge_articles table already exists |
| KB-02 | Agent can edit and publish/unpublish articles | Tiptap auto-save, status toggle in sidebar, RLS policies already allow agent/admin updates |
| KB-03 | Agent can create a KB article pre-filled from a ticket conversation ("Add to KB") | Migration adds source_ticket_id, server action concatenates public comments, redirects to editor |
| KB-04 | KB articles are searchable via full-text search (Portuguese) | search_knowledge_articles RPC exists but needs adaptation to include drafts for agents/admins |
| KB-05 | KB articles are organized by categories | categories table exists with RLS, category_id FK already on knowledge_articles (nullable) |
</phase_requirements>

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| @tiptap/react | ^2.x | Rich text editor React bindings | Headless, extensible, ProseMirror-based, works with Next.js SSR |
| @tiptap/pm | ^2.x | ProseMirror peer dependency | Required by @tiptap/react |
| @tiptap/starter-kit | ^2.x | Base extensions bundle (bold, italic, code, etc.) | Includes common nodes/marks, reduces boilerplate |
| @tiptap/extension-heading | ^2.x | H1/H2/H3 support | Required per user decision; may be included in StarterKit but needs levels config |
| @tiptap/extension-image | ^2.x | Inline images | Required per toolbar spec |
| @tiptap/extension-underline | ^2.x | Underline formatting | Not in StarterKit by default, required per toolbar spec |
| @tiptap/extension-placeholder | ^2.x | Empty editor placeholder text | Better UX: "Comece a escrever..." |

### Already Installed (reuse)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @tanstack/react-table | ^8.21.3 | Sortable data table | Articles list page with sortable columns |
| next-safe-action | ^8.1.8 | Type-safe server actions | All CRUD operations (create, update, delete, publish) |
| use-debounce | ^10.1.0 | Debounce hook | Auto-save: debounce editor onUpdate before saving |
| zod | ^4.3.6 | Schema validation | Input validation for article create/update |
| sonner | ^2.0.7 | Toast notifications | Success/error feedback |
| lucide-react | ^0.577.0 | Icons | Toolbar icons, status icons, navigation |
| date-fns | ^4.1.0 | Date formatting | Article dates in table and sidebar |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Tiptap | @uiw/react-md-editor (already installed) | MD editor is Markdown-only; Tiptap gives WYSIWYG HTML with extensible toolbar. User decided Tiptap. |
| @tanstack/react-table | Simple HTML table | Already installed, gives sorting/pagination/filtering for free |

**Installation:**
```bash
npm install @tiptap/react @tiptap/pm @tiptap/starter-kit @tiptap/extension-heading @tiptap/extension-image @tiptap/extension-underline @tiptap/extension-placeholder
```

**Note on Tiptap + Next.js SSR:** Tiptap must render client-side only. Use `'use client'` directive and pass `immediatelyRender: false` to `useEditor()` to prevent SSR hydration mismatch.

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/desk/knowledge/
│   ├── page.tsx                      # Articles list (table with filters)
│   ├── new/page.tsx                  # Redirects to editor with new article
│   ├── [id]/
│   │   ├── page.tsx                  # Read-only article view
│   │   └── edit/
│   │       └── page.tsx              # Editor page (Tiptap)
├── components/knowledge/
│   ├── article-editor.tsx            # Tiptap editor wrapper (client component)
│   ├── article-toolbar.tsx           # Editor toolbar buttons
│   ├── article-sidebar.tsx           # Properties panel (category, status, author, views)
│   ├── article-table.tsx             # @tanstack/react-table sortable table
│   ├── article-table-columns.tsx     # Column definitions
│   ├── article-preview.tsx           # Read-only article renderer
│   └── article-status-badge.tsx      # Published/Draft badge
├── lib/actions/knowledge.ts          # Server actions (CRUD, publish, search)
├── lib/validations/knowledge.ts      # Zod schemas
└── types/knowledge.ts                # Already exists
```

### Pattern 1: Tiptap Editor with Auto-Save
**What:** Client component wrapping Tiptap with debounced auto-save
**When to use:** Editor page
**Example:**
```typescript
// Source: Tiptap docs + use-debounce pattern
'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Heading from '@tiptap/extension-heading'
import Image from '@tiptap/extension-image'
import Underline from '@tiptap/extension-underline'
import Placeholder from '@tiptap/extension-placeholder'
import { useDebouncedCallback } from 'use-debounce'

function ArticleEditor({ article, onSave }: Props) {
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved')

  const debouncedSave = useDebouncedCallback(async (html: string) => {
    setSaveStatus('saving')
    await onSave({ content: html })
    setSaveStatus('saved')
  }, 1500)

  const editor = useEditor({
    immediatelyRender: false, // CRITICAL: prevents SSR hydration mismatch
    extensions: [
      StarterKit.configure({
        heading: false, // Use separate Heading extension for level control
      }),
      Heading.configure({ levels: [1, 2, 3] }),
      Image,
      Underline,
      Placeholder.configure({
        placeholder: 'Comece a escrever seu artigo...',
      }),
    ],
    content: article.content,
    onUpdate: ({ editor }) => {
      setSaveStatus('unsaved')
      debouncedSave(editor.getHTML())
    },
  })

  return (
    <div>
      <EditorToolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  )
}
```

### Pattern 2: Inline Editable Title (Notion-style)
**What:** Large contentEditable div for article title, no separate input field
**When to use:** Editor page header
**Example:**
```typescript
// Notion-style inline title
function InlineTitle({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const debouncedSave = useDebouncedCallback(onChange, 1500)

  return (
    <div
      contentEditable
      suppressContentEditableWarning
      className="text-3xl font-bold font-sora outline-none border-none
                 empty:before:content-['Sem_titulo'] empty:before:text-muted-foreground"
      onInput={(e) => debouncedSave(e.currentTarget.textContent ?? '')}
      dangerouslySetInnerHTML={{ __html: value }}
    />
  )
}
```

### Pattern 3: Server Action with next-safe-action
**What:** Type-safe server action for article CRUD
**When to use:** All mutations
**Example:**
```typescript
// src/lib/actions/knowledge.ts
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import { z } from 'zod'

const updateArticleSchema = z.object({
  id: z.string().uuid(),
  title: z.string().optional(),
  content: z.string().optional(),
  category_id: z.string().uuid().nullable().optional(),
  status: z.enum(['draft', 'published']).optional(),
})

export const updateArticle = actionClient
  .schema(updateArticleSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Nao autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Tenant nao encontrado')

    // Validate: category required when publishing
    if (parsedInput.status === 'published' && parsedInput.category_id === null) {
      throw new Error('Categoria obrigatoria para publicar')
    }

    const { data, error } = await supabase
      .from('knowledge_articles')
      .update(parsedInput)
      .eq('id', parsedInput.id)
      .select()
      .single()

    if (error) throw error
    return data
  })
```

### Pattern 4: Search RPC Adaptation for Agents
**What:** The existing `search_knowledge_articles` RPC only returns published articles. Need a new RPC or query for agents that includes drafts.
**When to use:** `/desk/knowledge` search
**Example:**
```sql
-- New migration: adapt search for agents
CREATE OR REPLACE FUNCTION public.search_knowledge_articles_agent(
  search_query text,
  p_tenant_id uuid,
  p_status text DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  title text,
  content text,
  category_id uuid,
  status text,
  author_id uuid,
  view_count integer,
  created_at timestamptz,
  updated_at timestamptz,
  rank real,
  snippet text
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT
    ka.id, ka.title, ka.content, ka.category_id, ka.status,
    ka.author_id, ka.view_count, ka.created_at, ka.updated_at,
    ts_rank(ka.fts, websearch_to_tsquery('portuguese', search_query)),
    ts_headline('portuguese', ka.content,
      websearch_to_tsquery('portuguese', search_query),
      'StartSel=<mark>, StopSel=</mark>, MaxWords=35, MinWords=15')
  FROM public.knowledge_articles ka
  WHERE ka.tenant_id = p_tenant_id
    AND (p_status IS NULL OR ka.status = p_status)
    AND ka.fts @@ websearch_to_tsquery('portuguese', search_query)
  ORDER BY ts_rank(ka.fts, websearch_to_tsquery('portuguese', search_query)) DESC
  LIMIT 50;
END;
$$;
```

### Anti-Patterns to Avoid
- **Storing Tiptap JSON in DB:** Store HTML string instead. The `content text` column is designed for this. Tiptap can load/save HTML natively via `editor.getHTML()` and the `content` prop.
- **Manual save button alongside auto-save:** User explicitly decided auto-save only. No save button.
- **SSR rendering of Tiptap:** Will cause hydration errors. Always use `immediatelyRender: false` and `'use client'`.
- **Querying all articles without pagination:** Use @tanstack/react-table's built-in pagination. Fetch with a reasonable limit.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Rich text editing | Custom contentEditable | Tiptap + StarterKit | ProseMirror under the hood handles cursor, selection, undo/redo, paste sanitization |
| Sortable data table | Custom sort logic | @tanstack/react-table | Already installed, handles multi-column sort, pagination, filtering |
| Debounced auto-save | Custom setTimeout | `useDebouncedCallback` from use-debounce | Already installed, handles cleanup, cancellation |
| FTS search | Custom LIKE queries | PostgreSQL tsvector + websearch_to_tsquery | Already configured with Portuguese dictionary, GIN index, ranking |
| Input validation | Manual if/else | Zod schemas + next-safe-action | Type-safe, composable, automatic error messages |

**Key insight:** Most infrastructure already exists. The migration has FTS, RLS, RPCs. The packages for table and debounce are installed. The main new dependency is Tiptap.

## Common Pitfalls

### Pitfall 1: Tiptap SSR Hydration Mismatch
**What goes wrong:** Editor renders different HTML on server vs client, causing React hydration errors
**Why it happens:** Tiptap is browser-only (relies on DOM APIs)
**How to avoid:** Always pass `immediatelyRender: false` to `useEditor()`. Use `'use client'` directive.
**Warning signs:** Console errors about hydration mismatch, editor content flickering on load

### Pitfall 2: Auto-Save Race Conditions
**What goes wrong:** Multiple save requests in flight, older save overwrites newer content
**Why it happens:** User types fast, debounce fires multiple times before previous save completes
**How to avoid:** Use an abort controller or sequence number. Cancel in-flight request when new save starts. `useDebouncedCallback` with `{ leading: false, trailing: true }` helps.
**Warning signs:** Content reverting after typing, "Salvo" showing for stale content

### Pitfall 3: Category Validation on Publish Only
**What goes wrong:** Category is required for published articles but nullable in DB. If validation only happens client-side, an API call could publish without category.
**Why it happens:** Dual validation needed: client for UX, server for integrity
**How to avoid:** Server action must check: if status is being set to 'published', category_id must not be null. Add a DB CHECK constraint or do it in the action.
**Warning signs:** Published articles appearing without category in portal

### Pitfall 4: FTS on HTML Content
**What goes wrong:** HTML tags appear in search snippets, FTS indexes HTML tags
**Why it happens:** `content` column stores HTML, but `to_tsvector` processes raw text including tags
**How to avoid:** Two approaches: (1) strip HTML before storing in a separate `content_plain` column for FTS, or (2) accept that PostgreSQL's `to_tsvector` handles HTML reasonably well (it strips tags during tokenization). The current migration uses `to_tsvector('portuguese', coalesce(content, ''))` which will include tag names in the index. For this phase, this is acceptable since HTML tag names are short and rarely match Portuguese search terms. If it becomes a problem, add a `content_plain` generated column.
**Warning signs:** Search returning irrelevant results matching HTML attributes

### Pitfall 5: Missing source_ticket_id Column
**What goes wrong:** Cannot link KB articles back to their source ticket
**Why it happens:** Current `knowledge_articles` table has no `source_ticket_id` column
**How to avoid:** Add a migration: `ALTER TABLE knowledge_articles ADD COLUMN source_ticket_id uuid REFERENCES tickets(id) ON DELETE SET NULL`
**Warning signs:** "Criado a partir do ticket #123" link cannot be stored

### Pitfall 6: Tenant Isolation in Article Creation
**What goes wrong:** Article created without tenant_id, or with wrong tenant_id
**Why it happens:** Forgetting to set tenant_id from JWT/profile when creating article
**How to avoid:** Always use `getTenantId()` in server actions, set tenant_id server-side (never from client input)
**Warning signs:** Articles visible to wrong organization

## Code Examples

### Creating an Article from Ticket (Ticket-to-KB)
```typescript
// Server action: create article pre-filled from ticket comments
export const createArticleFromTicket = actionClient
  .schema(z.object({ ticketId: z.string().uuid() }))
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Nao autenticado')
    const tenantId = await getTenantId(supabase, user.id)

    // Fetch ticket + public comments
    const { data: ticket } = await supabase
      .from('tickets')
      .select('id, title, description')
      .eq('id', parsedInput.ticketId)
      .single()

    const { data: comments } = await supabase
      .from('ticket_comments')
      .select('content, is_internal, created_at')
      .eq('ticket_id', parsedInput.ticketId)
      .eq('is_internal', false)
      .order('created_at', { ascending: true })

    // Build initial content from ticket + comments
    const content = [
      ticket?.description ?? '',
      ...(comments?.map(c => c.content) ?? [])
    ].filter(Boolean).join('\n\n')

    // Create draft article
    const { data: article, error } = await supabase
      .from('knowledge_articles')
      .insert({
        tenant_id: tenantId,
        title: ticket?.title ?? 'Novo artigo',
        content,
        status: 'draft',
        author_id: user.id,
        source_ticket_id: parsedInput.ticketId,
      })
      .select()
      .single()

    if (error) throw error
    return article
  })
```

### Articles Table with @tanstack/react-table
```typescript
// Column definitions
import { ColumnDef } from '@tanstack/react-table'
import { KnowledgeArticle } from '@/types/knowledge'

export const columns: ColumnDef<KnowledgeArticle & { category_name?: string; author_name?: string }>[] = [
  {
    accessorKey: 'title',
    header: 'Titulo',
    cell: ({ row }) => <span className="font-medium">{row.getValue('title')}</span>,
  },
  {
    accessorKey: 'category_name',
    header: 'Categoria',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <Badge variant={row.getValue('status') === 'published' ? 'default' : 'secondary'}
             className={row.getValue('status') === 'published' ? 'bg-green-600' : 'bg-gray-400'}>
        {row.getValue('status') === 'published' ? 'Publicado' : 'Rascunho'}
      </Badge>
    ),
  },
  {
    accessorKey: 'author_name',
    header: 'Autor',
  },
  {
    accessorKey: 'updated_at',
    header: 'Data',
    cell: ({ row }) => format(new Date(row.getValue('updated_at')), "dd/MM/yyyy HH:mm"),
  },
  {
    accessorKey: 'view_count',
    header: 'Views',
  },
]
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Draft.js / Slate.js | Tiptap 2.x (ProseMirror-based) | 2022+ | Better extension system, headless approach, active maintenance |
| Markdown-only editors | WYSIWYG with HTML output | Ongoing | Better UX for non-technical users (agents writing KB articles) |
| Custom debounce hooks | use-debounce library | 2023+ | Battle-tested, handles edge cases (unmount cleanup, cancellation) |

**Note:** The project currently has `@uiw/react-md-editor` installed but it is not used anywhere in the codebase. Tiptap replaces it for this phase per user decision.

## Open Questions

1. **Image upload in Tiptap**
   - What we know: Toolbar includes image support. Supabase Storage bucket exists for attachments.
   - What's unclear: Whether to use drag-and-drop image upload or just URL insertion. Need to decide on the upload-to-storage flow within the editor.
   - Recommendation: Start with image URL insertion. Add drag-and-drop upload in a later iteration if needed. The Tiptap Image extension supports both.

2. **Attachment support in editor toolbar**
   - What we know: Toolbar spec includes "attachment" button alongside image
   - What's unclear: What format attachments take in a rich text editor (file links? download cards?)
   - Recommendation: Implement as file links inserted into content. Upload to Supabase Storage, insert `<a>` tag with download link. Reuse existing storage patterns from ticket attachments if available.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | Vitest 4.x + @testing-library/react 16.x |
| Config file | `vitest.config.ts` (exists) |
| Quick run command | `npx vitest run tests/knowledge/ --reporter=verbose` |
| Full suite command | `npx vitest run --reporter=verbose` |

### Phase Requirements -> Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| KB-01 | Create article with title, content, category | unit | `npx vitest run tests/knowledge/create-article.test.ts -x` | Wave 0 |
| KB-02 | Edit and publish/unpublish articles | unit | `npx vitest run tests/knowledge/publish-article.test.ts -x` | Wave 0 |
| KB-03 | Create article from ticket conversation | unit | `npx vitest run tests/knowledge/ticket-to-kb.test.ts -x` | Wave 0 |
| KB-04 | Search articles via FTS Portuguese | unit | `npx vitest run tests/knowledge/search-articles.test.ts -x` | Wave 0 |
| KB-05 | Articles organized by categories | unit | `npx vitest run tests/knowledge/article-categories.test.ts -x` | Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run tests/knowledge/ --reporter=verbose`
- **Per wave merge:** `npx vitest run --reporter=verbose`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `tests/knowledge/create-article.test.ts` -- covers KB-01
- [ ] `tests/knowledge/publish-article.test.ts` -- covers KB-02
- [ ] `tests/knowledge/ticket-to-kb.test.ts` -- covers KB-03
- [ ] `tests/knowledge/search-articles.test.ts` -- covers KB-04
- [ ] `tests/knowledge/article-categories.test.ts` -- covers KB-05
- [ ] `tests/helpers/supabase-mock.ts` -- shared Supabase mock (may exist from previous phases)

## Database Changes Required

### Migration: Add source_ticket_id
```sql
-- Migration: add source_ticket_id to knowledge_articles for ticket-to-KB traceability
ALTER TABLE public.knowledge_articles
  ADD COLUMN source_ticket_id uuid REFERENCES public.tickets(id) ON DELETE SET NULL;

CREATE INDEX knowledge_articles_source_ticket ON public.knowledge_articles(source_ticket_id);
```

### Migration: Agent search RPC
```sql
-- New RPC that includes drafts and status/author fields for agent view
CREATE OR REPLACE FUNCTION public.search_knowledge_articles_agent(
  search_query text,
  p_tenant_id uuid,
  p_status text DEFAULT NULL
)
RETURNS TABLE (
  id uuid, title text, content text, category_id uuid, status text,
  author_id uuid, view_count integer, created_at timestamptz,
  updated_at timestamptz, rank real, snippet text
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  RETURN QUERY
  SELECT ka.id, ka.title, ka.content, ka.category_id, ka.status,
    ka.author_id, ka.view_count, ka.created_at, ka.updated_at,
    ts_rank(ka.fts, websearch_to_tsquery('portuguese', search_query)),
    ts_headline('portuguese', ka.content,
      websearch_to_tsquery('portuguese', search_query),
      'StartSel=<mark>, StopSel=</mark>, MaxWords=35, MinWords=15')
  FROM public.knowledge_articles ka
  WHERE ka.tenant_id = p_tenant_id
    AND (p_status IS NULL OR ka.status = p_status)
    AND ka.fts @@ websearch_to_tsquery('portuguese', search_query)
  ORDER BY ts_rank(ka.fts, websearch_to_tsquery('portuguese', search_query)) DESC
  LIMIT 50;
END;
$$;
```

## Sources

### Primary (HIGH confidence)
- [Tiptap Getting Started](https://tiptap.dev/docs/editor/getting-started/overview) - installation, extensions, SSR setup
- [Tiptap Next.js Guide](https://tiptap.dev/docs/editor/getting-started/install/nextjs) - Next.js specific configuration
- [Tiptap Placeholder Extension](https://tiptap.dev/docs/editor/extensions/functionality/placeholder) - placeholder configuration
- [TanStack Table Sorting](https://tanstack.com/table/v8/docs/guide/sorting) - sorting API
- Existing codebase: `supabase/migrations/20260306142738_knowledge_articles.sql` - full schema, RLS, RPCs
- Existing codebase: `src/types/knowledge.ts` - TypeScript types
- Existing codebase: `src/lib/safe-action.ts` - action client pattern
- Existing codebase: `src/lib/get-tenant-id.ts` - tenant resolution pattern

### Secondary (MEDIUM confidence)
- [Tiptap auto-save discussion](https://github.com/ueberdosis/tiptap/discussions/2871) - community patterns for debounced saving
- [Tiptap state debouncing](https://ncoughlin.com/posts/react-redux-tiptap-state-debouncing) - practical debounce implementation

### Tertiary (LOW confidence)
- None

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Tiptap is well-documented, other libraries already installed
- Architecture: HIGH - follows established project patterns (safe-action, RLS, route groups)
- Pitfalls: HIGH - based on direct code inspection of migrations and types
- Database: HIGH - migrations inspected, gaps (source_ticket_id) identified

**Research date:** 2026-03-10
**Valid until:** 2026-04-10 (stable domain, unlikely to change)
