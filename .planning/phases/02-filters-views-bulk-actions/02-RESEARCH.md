# Phase 2: Filters, Views & Bulk Actions - Research

**Researched:** 2026-03-10
**Domain:** Ticket filtering, saved views, bulk operations, full-text search (command palette)
**Confidence:** HIGH

## Summary

Phase 2 adds three major feature areas to the Desk workspace built in Phase 1: (1) multi-select filter dropdowns in the ticket list header, (2) custom saved views with CRUD and badge counts, and (3) bulk actions with a floating action bar. Additionally, a global search command palette (Ctrl+K) provides cross-entity search using the existing PostgreSQL FTS infrastructure.

The project already has all necessary libraries installed: `cmdk` 1.1.1 for the command palette, `use-debounce` 10.1.0 for search debouncing, and shadcn/ui components (Command, Popover, Checkbox, Dialog, Badge, DropdownMenu, Calendar) for the UI layer. The database already has FTS columns with GIN indexes on `tickets.fts` (Portuguese), `knowledge_articles.fts` (Portuguese weighted A/B), and `user_profiles.fts` (simple), plus a `global_search` RPC function. The main new DB work is a `saved_views` table for custom views.

**Primary recommendation:** Use URL search params as the single source of truth for active filters, build multi-select filter dropdowns with Popover+Command composition from shadcn, create a `saved_views` table scoped to user+tenant, and wire the command palette using the existing `CommandDialog` component with the `global_search` RPC.

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions
- Dropdowns inline no header da lista de tickets: status, prioridade, atribuido, periodo de data
- Todos os dropdowns sao multi-select (permite marcar multiplos valores)
- Dropdown com filtro ativo muda visual (fundo azul claro) e mostra contador de valores selecionados
- Botao "Limpar filtros" aparece quando ha filtros ativos
- Campo de busca textual no header da lista (FILT-02) -- busca local na lista
- Apenas 4 filtros nesta fase: status, prioridade, atribuido, data
- Fluxo de criacao de view: aplica filtros, clica "Salvar como view", da nome, aparece no painel
- Views customizadas sao pessoais (cada atendente ve so as suas)
- Gerenciamento via menu de contexto (icone tres pontos no hover): Renomear, Editar filtros, Excluir
- Todas as views mostram badge com contagem de tickets
- Views padrao ja existem da Phase 1
- Views customizadas aparecem abaixo das padrao, separadas por divisor
- Checkboxes sempre visiveis a esquerda de cada ticket
- Checkbox no header para "Selecionar todos" da pagina visivel
- Banner estilo Gmail "Selecionar todos os N tickets desta view?"
- Barra de acoes flutuante na base quando ha selecao
- Barra mostra: "X selecionados" + botoes (Status, Atribuir, Prioridade) + cancelar
- Todas acoes em massa requerem dialog de confirmacao
- Atalho Ctrl+K abre command palette centralizado
- Campo de busca no topbar aciona o mesmo palette
- Estado vazio: mostra "Recentes" e "Acoes rapidas"
- Resultados categorizados: TICKETS e ARTIGOS KB com snippets
- Busca usa FTS com configuracao Portuguese
- Selecionar resultado navega direto
- Navegacao por teclado: setas, Enter, Esc

### Claude's Discretion
- Nivel de detalhe dos snippets nos resultados de busca
- Debounce da busca (tempo de espera antes de query)
- Animacoes de entrada/saida do command palette e barra de acoes
- Loading states durante busca e acoes em massa
- Limite de resultados no palette vs "Ver todos os resultados"
- Armazenamento de itens recentes (localStorage vs DB)

### Deferred Ideas (OUT OF SCOPE)
None -- discussion stayed within phase scope
</user_constraints>

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|-----------------|
| FILT-01 | Agent can filter ticket list by status, priority, assignee, and date range | Multi-select Popover+Command pattern, URL search params as source of truth, server-side filtering via TicketQueryParams |
| FILT-02 | Agent can search tickets by text in the ticket list header | Client-side text filter on loaded list OR server-side `ilike` on title; use-debounce for input |
| FILT-03 | Default views exist: My Tickets, Past Due, High Priority, Unassigned, All Tickets | Already rendered in Phase 1 views panel; Phase 2 adds badge counts via count queries |
| FILT-04 | Agent can create custom saved views with name and filter criteria | New `saved_views` table, next-safe-action CRUD, Dialog for name input |
| FILT-05 | Views show badge counts for matching tickets | Supabase `.select('id', { count: 'exact', head: true })` per view filter set |
| FILT-06 | Active view is highlighted in views panel | URL-based active state matching against view filter criteria |
| BULK-01 | Agent can select multiple tickets via checkboxes | React state Set for selection, Checkbox component, "select all" with banner |
| BULK-02 | Agent can change status of selected tickets in batch | Bulk update server action with Supabase `.in('id', ids).update()` |
| BULK-03 | Agent can reassign selected tickets in batch | Same bulk action pattern, assignee picker in confirmation dialog |
| BULK-04 | Agent can change priority of selected tickets in batch | Same bulk action pattern, priority picker in confirmation dialog |
| SRCH-01 | Agent can search across tickets and KB articles from topbar | CommandDialog + global_search RPC (already exists) |
| SRCH-02 | Search results show categorized results with snippets | ts_headline for snippets, CommandGroup per category |
| SRCH-03 | Search uses full-text search with Portuguese support | websearch_to_tsquery('portuguese', ...) already configured in global_search RPC |
</phase_requirements>

## Standard Stack

### Core (Already Installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| cmdk | 1.1.1 | Command palette (Ctrl+K) | Headless, keyboard-first, used by Linear/Vercel; shadcn Command wraps it |
| use-debounce | 10.1.0 | Debounce search input | Simple hook, already in project |
| @radix-ui/react-popover | 1.1.15 | Multi-select filter dropdowns | Part of shadcn Popover, accessible |
| @radix-ui/react-checkbox | 1.3.3 | Ticket selection checkboxes | Part of shadcn Checkbox |
| @radix-ui/react-dialog | 1.1.15 | Confirmation dialogs, save view dialog | Part of shadcn Dialog |
| @radix-ui/react-dropdown-menu | 2.1.16 | View context menu (rename/edit/delete) | Part of shadcn DropdownMenu |
| react-day-picker | 9.14.0 | Date range filter | Part of shadcn Calendar |
| next-safe-action | 8.1.8 | Server actions (CRUD views, bulk ops) | Project standard for validated actions |
| zod | 4.3.6 | Schema validation for actions | Project standard |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| sonner | 2.0.7 | Toast notifications after bulk actions | Success/error feedback |
| lucide-react | 0.577.0 | Icons (Filter, Search, Check, X, MoreHorizontal) | All UI icons |
| date-fns | 4.1.0 | Date range formatting and comparison | Date filter display |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| URL search params for filters | React state only | URL params enable shareable links, back/forward nav, and view save/restore |
| Popover+Command for multi-select | Custom multi-select component | Popover+Command is the shadcn blessed pattern; already have both components |
| localStorage for recent items | DB table | localStorage is simpler, no migration needed, sufficient for personal recents |

**Installation:** No new packages needed. Everything is already installed.

## Architecture Patterns

### Recommended Project Structure
```
src/
  app/desk/tickets/
    _components/
      ticket-filters.tsx        # Filter bar with multi-select dropdowns
      ticket-list.tsx            # List with checkboxes + selection state
      bulk-actions-bar.tsx       # Floating action bar at bottom
      saved-views-panel.tsx      # Custom views section in views panel
      save-view-dialog.tsx       # Dialog to name/save a view
      view-context-menu.tsx      # Three-dot menu for view management
  components/
    search/
      command-palette.tsx        # Global Ctrl+K search modal
      search-trigger.tsx         # Topbar search field that opens palette
      search-result-item.tsx     # Individual result row with snippet
  lib/
    actions/
      saved-views.ts             # CRUD actions for saved_views
      bulk-tickets.ts            # Bulk update actions
    queries/
      ticket-filters.ts          # Filtered ticket list query
      view-counts.ts             # Badge count queries for views
      search.ts                  # Global search query wrapper
  hooks/
    use-ticket-selection.ts      # Selection state management hook
    use-recent-items.ts          # localStorage-based recent items
  types/
    views.ts                     # SavedView, ViewFilter types
```

### Pattern 1: URL Search Params as Filter Source of Truth
**What:** All active filters are stored in URL search params (e.g., `?status=open,in_progress&priority=high&assignedTo=uuid`)
**When to use:** Always for the ticket list page filters
**Example:**
```typescript
// Read filters from URL
import { useSearchParams } from 'next/navigation'

interface ActiveFilters {
  status: TicketStatus[]
  priority: TicketPriority[]
  assignedTo: string[]
  dateFrom: string | null
  dateTo: string | null
  search: string | null
}

function parseFilters(params: URLSearchParams): ActiveFilters {
  return {
    status: (params.get('status')?.split(',') ?? []) as TicketStatus[],
    priority: (params.get('priority')?.split(',') ?? []) as TicketPriority[],
    assignedTo: params.get('assignedTo')?.split(',') ?? [],
    dateFrom: params.get('dateFrom'),
    dateTo: params.get('dateTo'),
    search: params.get('q'),
  }
}

// Update filters by pushing to URL
function setFilter(key: string, values: string[]) {
  const params = new URLSearchParams(searchParams.toString())
  if (values.length) params.set(key, values.join(','))
  else params.delete(key)
  router.push(`?${params.toString()}`, { scroll: false })
}
```

### Pattern 2: Multi-Select Filter Dropdown (Popover + Command)
**What:** Each filter dropdown uses Popover as container and Command for searchable option list with checkmarks
**When to use:** Status, priority, and assignee filter dropdowns
**Example:**
```typescript
// Source: shadcn combobox multi-select pattern
'use client'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Command, CommandInput, CommandList, CommandItem, CommandEmpty } from '@/components/ui/command'
import { Badge } from '@/components/ui/badge'
import { Check } from 'lucide-react'

function MultiSelectFilter({
  label,
  options,
  selected,
  onSelectionChange,
}: {
  label: string
  options: { value: string; label: string }[]
  selected: string[]
  onSelectionChange: (values: string[]) => void
}) {
  const isActive = selected.length > 0

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className={cn(
          'inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm',
          isActive && 'bg-blue-50 border-blue-200 text-blue-700'
        )}>
          {label}
          {isActive && (
            <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 justify-center">
              {selected.length}
            </Badge>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-0" align="start">
        <Command>
          <CommandInput placeholder={`Filtrar ${label.toLowerCase()}...`} />
          <CommandList>
            <CommandEmpty>Nenhum resultado.</CommandEmpty>
            {options.map((opt) => (
              <CommandItem
                key={opt.value}
                onSelect={() => {
                  const next = selected.includes(opt.value)
                    ? selected.filter((v) => v !== opt.value)
                    : [...selected, opt.value]
                  onSelectionChange(next)
                }}
              >
                <Check className={cn('mr-2 h-4 w-4',
                  selected.includes(opt.value) ? 'opacity-100' : 'opacity-0'
                )} />
                {opt.label}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
```

### Pattern 3: Ticket Selection State Hook
**What:** Centralized hook managing ticket selection with Set-based state
**When to use:** Ticket list with checkboxes and bulk actions
**Example:**
```typescript
'use client'
import { useState, useCallback } from 'react'

export function useTicketSelection(visibleIds: string[]) {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [selectAllInView, setSelectAllInView] = useState(false)

  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
    setSelectAllInView(false)
  }, [])

  const togglePage = useCallback(() => {
    setSelected((prev) => {
      const allSelected = visibleIds.every((id) => prev.has(id))
      if (allSelected) return new Set()
      return new Set(visibleIds)
    })
    setSelectAllInView(false)
  }, [visibleIds])

  const clear = useCallback(() => {
    setSelected(new Set())
    setSelectAllInView(false)
  }, [])

  const isAllPageSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.has(id))

  return { selected, toggle, togglePage, clear, isAllPageSelected, selectAllInView, setSelectAllInView }
}
```

### Pattern 4: Bulk Action with Confirmation
**What:** Server action that updates multiple tickets at once, wrapped with next-safe-action and confirmation dialog
**When to use:** All bulk operations (status, assignee, priority)
**Example:**
```typescript
// lib/actions/bulk-tickets.ts
'use server'
import { createSafeActionClient } from 'next-safe-action'
import { z } from 'zod'

const action = createSafeActionClient()

export const bulkUpdateStatus = action
  .schema(z.object({
    ticketIds: z.array(z.string().uuid()).min(1).max(100),
    status: z.enum(['open', 'in_progress', 'awaiting_client', 'resolved', 'closed']),
  }))
  .action(async ({ parsedInput: { ticketIds, status } }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const { error, count } = await supabase
      .from('tickets')
      .update({ status })
      .in('id', ticketIds)

    if (error) throw error
    // RLS ensures tenant scoping automatically
    return { updated: count }
  })
```

### Pattern 5: Command Palette with Global Search RPC
**What:** CommandDialog with debounced search calling the existing `global_search` RPC
**When to use:** Ctrl+K global search
**Example:**
```typescript
'use client'
import { CommandDialog, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty } from '@/components/ui/command'
import { useDebouncedCallback } from 'use-debounce'

function CommandPalette({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<GlobalSearchResult | null>(null)
  const [loading, setLoading] = useState(false)

  const search = useDebouncedCallback(async (term: string) => {
    if (term.length < 2) { setResults(null); return }
    setLoading(true)
    const { data } = await supabase.rpc('global_search', {
      search_query: term,
      result_limit: 5,
    })
    // Group by type
    const grouped: GlobalSearchResult = { tickets: [], users: [], articles: [] }
    data?.forEach((item: SearchItem) => {
      grouped[`${item.type}s` as keyof GlobalSearchResult]?.push(item)
    })
    setResults(grouped)
    setLoading(false)
  }, 300)

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Buscar tickets, artigos..."
        value={query}
        onValueChange={(v) => { setQuery(v); search(v) }}
      />
      <CommandList>
        {/* Empty state with recents and quick actions when no query */}
        {/* Grouped results when searching */}
      </CommandList>
    </CommandDialog>
  )
}
```

### Anti-Patterns to Avoid
- **Client-side filtering of large datasets:** Always filter server-side via Supabase query params. The URL params drive the server query, not a client-side filter on all tickets.
- **Storing filters only in React state:** Use URL search params so filters survive refresh, enable browser back/forward, and can be saved as views.
- **Individual updates in bulk actions:** Never loop `.update()` per ticket. Use `.in('id', ids)` for a single query.
- **Unscoped saved views:** Always include `user_id` AND `tenant_id` on saved_views for RLS.
- **Blocking UI during bulk ops:** Use optimistic UI or at minimum show a loading state; don't freeze the entire list.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Command palette | Custom modal with keyboard nav | `cmdk` via shadcn `CommandDialog` | Accessible, keyboard nav, aria roles, focus management all handled |
| Multi-select dropdown | Custom dropdown with checkboxes | `Popover` + `Command` composition | Searchable list, keyboard nav, proper focus trap |
| Date range picker | Custom date inputs | shadcn `Calendar` with `react-day-picker` range mode | Complex date UX, locale support |
| Debounced search | Manual setTimeout/clearTimeout | `use-debounce` `useDebouncedCallback` | Handles cleanup, stale closures |
| Full-text search | Client-side search/regex | PostgreSQL FTS via `websearch_to_tsquery` | Language stemming, ranking, GIN index performance |
| Search snippets | Client-side string truncation | `ts_headline()` in PostgreSQL | Proper word boundary highlighting, configurable context |

**Key insight:** The project already has all infrastructure for these features -- cmdk is installed, FTS columns and RPC exist, shadcn components are available. The work is integration and UI composition, not infrastructure.

## Common Pitfalls

### Pitfall 1: cmdk Filtering Conflicts with Async Search
**What goes wrong:** cmdk has built-in client-side filtering that conflicts with server-side search results. Items disappear because cmdk filters them client-side after you already filtered server-side.
**Why it happens:** cmdk's `Command` component filters children by default based on the input value.
**How to avoid:** Set `shouldFilter={false}` on the `Command` component when using server-side search (command palette). Keep default filtering for static lists (filter dropdowns).
**Warning signs:** Search results flicker or disappear after appearing.

### Pitfall 2: N+1 Queries for View Badge Counts
**What goes wrong:** Fetching badge counts for each view individually causes N+1 queries (5 default + N custom views).
**Why it happens:** Naive implementation calls `.select('id', { count: 'exact', head: true })` per view.
**How to avoid:** Create a single RPC function `get_view_counts` that returns all counts in one query using CASE/WHEN or a CTE approach. Alternatively, batch the counts into a single parallel Promise.all with reasonable caching.
**Warning signs:** Views panel loads slowly, multiple sequential network requests visible in devtools.

### Pitfall 3: Bulk Update Without History Logging
**What goes wrong:** Bulk updates via `.in('id', ids).update()` bypass the ticket_history trigger if the trigger only fires per-row (it does -- it's a BEFORE UPDATE trigger).
**Why it happens:** The `ticket_history_trigger` fires per-row, so it does work for bulk updates. However, the `actor_id` needs to come from somewhere.
**How to avoid:** Verify the trigger reads `auth.uid()` for the actor. If the trigger uses `NEW.updated_by` or similar, ensure the bulk update sets that field. Test with a small batch first.
**Warning signs:** Bulk-changed tickets have no history entries.

### Pitfall 4: Stale Selection After Filter Change
**What goes wrong:** User selects tickets, changes filter, selected tickets are no longer visible but selection state persists, leading to bulk actions on invisible tickets.
**Why it happens:** Selection state (Set of IDs) is independent of visible tickets.
**How to avoid:** Clear selection state whenever filters/URL params change. Add a `useEffect` that clears selection on searchParams change.
**Warning signs:** "X selecionados" counter doesn't match visible checked items.

### Pitfall 5: Saved View Filter Serialization Mismatch
**What goes wrong:** Filters saved as JSON in DB don't match the URL param format, causing views to not restore correctly.
**Why it happens:** Two different serialization formats (JSON object vs URL query string).
**How to avoid:** Define a single `ViewFilter` type that serializes cleanly to both JSON (for DB) and URL params. Use the same parse/serialize functions for both directions.
**Warning signs:** Clicking a saved view shows wrong or no filters.

### Pitfall 6: Date Range Filter Timezone Issues
**What goes wrong:** Date filter shows wrong results because the date range comparison uses different timezones on client vs server.
**Why it happens:** Client sends local date strings, server compares against UTC timestamps.
**How to avoid:** Always convert date range to start-of-day and end-of-day in the user's timezone before sending to server. Use `date-fns` `startOfDay`/`endOfDay` with timezone awareness.
**Warning signs:** Tickets created "today" don't appear in today's date filter.

## Code Examples

### Database Migration: saved_views Table
```sql
-- New migration: saved_views for custom view persistence
CREATE TABLE public.saved_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES public.organizations(id),
  name text NOT NULL,
  filters jsonb NOT NULL DEFAULT '{}',
  sort_by text DEFAULT 'created_at',
  sort_order text DEFAULT 'desc' CHECK (sort_order IN ('asc', 'desc')),
  position integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_saved_views_user ON public.saved_views(user_id);
CREATE INDEX idx_saved_views_tenant ON public.saved_views(tenant_id);

ALTER TABLE public.saved_views ENABLE ROW LEVEL SECURITY;

-- Users can only see their own views
CREATE POLICY "saved_views_select_own"
  ON public.saved_views FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "saved_views_insert_own"
  ON public.saved_views FOR INSERT TO authenticated
  WITH CHECK (
    user_id = auth.uid()
    AND tenant_id = (SELECT public.requesting_org_id())
  );

CREATE POLICY "saved_views_update_own"
  ON public.saved_views FOR UPDATE TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "saved_views_delete_own"
  ON public.saved_views FOR DELETE TO authenticated
  USING (user_id = auth.uid());

CREATE TRIGGER saved_views_updated_at
  BEFORE UPDATE ON public.saved_views
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
```

### ViewFilter Type Definition
```typescript
// src/types/views.ts
import type { TicketStatus, TicketPriority } from '@/types/tickets'

export interface ViewFilter {
  status?: TicketStatus[]
  priority?: TicketPriority[]
  assignedTo?: string[]   // user UUIDs
  dateFrom?: string        // ISO date string
  dateTo?: string          // ISO date string
  search?: string
}

export interface SavedView {
  id: string
  user_id: string
  tenant_id: string
  name: string
  filters: ViewFilter
  sort_by: string
  sort_order: 'asc' | 'desc'
  position: number
  created_at: string
  updated_at: string
}

// Default views (not stored in DB, defined in code)
export interface DefaultView {
  id: string               // e.g., 'my-tickets', 'past-due'
  name: string
  icon: string             // lucide icon name
  filters: ViewFilter
  isDefault: true
}
```

### Enhanced global_search RPC with Snippets
```sql
-- Update global_search to include ts_headline snippets for tickets
-- This replaces the existing RPC or creates a new search_with_snippets variant
CREATE OR REPLACE FUNCTION public.global_search_with_snippets(
  search_query text,
  result_limit integer DEFAULT 5
)
RETURNS TABLE (
  id uuid,
  type text,
  title text,
  subtitle text,
  snippet text,
  metadata jsonb,
  rank real
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
AS $$
DECLARE
  tsq_pt tsquery;
BEGIN
  tsq_pt := websearch_to_tsquery('portuguese', search_query);

  RETURN QUERY
  -- Tickets with headline snippet from title
  (
    SELECT
      t.id,
      'ticket'::text AS type,
      t.title,
      coalesce(up.full_name, 'Solicitante') AS subtitle,
      ts_headline('portuguese', t.title, tsq_pt,
        'StartSel=<mark>, StopSel=</mark>, MaxWords=20, MinWords=8'
      ) AS snippet,
      jsonb_build_object(
        'status', t.status,
        'priority', t.priority
      ) AS metadata,
      ts_rank(t.fts, tsq_pt) AS rank
    FROM public.tickets t
    LEFT JOIN public.user_profiles up ON up.user_id = t.requester_id
    WHERE t.fts @@ tsq_pt
       OR t.id::text ILIKE search_query || '%'
    ORDER BY ts_rank(t.fts, tsq_pt) DESC
    LIMIT result_limit
  )
  UNION ALL
  -- KB Articles with content snippet
  (
    SELECT
      ka.id,
      'article'::text AS type,
      ka.title,
      coalesce(c.name, '') AS subtitle,
      ts_headline('portuguese', ka.content, tsq_pt,
        'StartSel=<mark>, StopSel=</mark>, MaxWords=35, MinWords=15'
      ) AS snippet,
      jsonb_build_object('category', coalesce(c.name, '')) AS metadata,
      ts_rank(ka.fts, tsq_pt) AS rank
    FROM public.knowledge_articles ka
    LEFT JOIN public.categories c ON c.id = ka.category_id
    WHERE ka.fts @@ tsq_pt
      AND ka.status = 'published'
    ORDER BY ts_rank(ka.fts, tsq_pt) DESC
    LIMIT result_limit
  );
END;
$$;
```

### Recent Items with localStorage
```typescript
// src/hooks/use-recent-items.ts
import { useCallback, useSyncExternalStore } from 'react'
import type { RecentItem } from '@/types/search'

const STORAGE_KEY = 'i9-recent-items'
const MAX_ITEMS = 10

function getSnapshot(): RecentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  return () => window.removeEventListener('storage', callback)
}

export function useRecentItems() {
  const items = useSyncExternalStore(subscribe, getSnapshot, () => [])

  const addRecent = useCallback((item: Omit<RecentItem, 'accessedAt'>) => {
    const current = getSnapshot().filter((i) => i.id !== item.id)
    const next = [{ ...item, accessedAt: Date.now() }, ...current].slice(0, MAX_ITEMS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    window.dispatchEvent(new Event('storage'))
  }, [])

  return { items, addRecent }
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Custom keyboard nav for palettes | cmdk library (headless, accessible) | 2023+ | Zero custom keyboard code needed |
| Client-side full-text search | PostgreSQL FTS with tsvector/tsquery | Always been superior, but now standard | Proper stemming, ranking, snippets |
| Individual filter components | Popover+Command composition (shadcn pattern) | 2024+ | Consistent multi-select UX across all filters |
| React state for filters | URL search params as source of truth | Next.js App Router pattern | Shareable URLs, browser nav, SSR compatible |

**Deprecated/outdated:**
- `plainto_tsquery` for user-facing search: Use `websearch_to_tsquery` instead (supports quotes, OR, negation)
- cmdk v0.x: Project already uses v1.1.1 which is current

## Open Questions

1. **Ticket description in FTS**
   - What we know: Current `tickets.fts` only indexes `title`. Description is not in the tsvector.
   - What's unclear: Should global search also match ticket descriptions? This would require updating the generated column.
   - Recommendation: Add description to the FTS column with weight B: `setweight(to_tsvector('portuguese', coalesce(title, '')), 'A') || setweight(to_tsvector('portuguese', coalesce(description, '')), 'B')`. This is a migration change.

2. **View count caching strategy**
   - What we know: Badge counts need to update as tickets change, but real-time counts per view could be expensive.
   - What's unclear: How frequently counts should refresh.
   - Recommendation: Fetch counts on page load and on filter change. Use `revalidatePath` after bulk actions to refresh counts. No real-time subscription for counts in this phase.

3. **"Select all in view" total count**
   - What we know: The Gmail-style banner says "Selecionar todos os N tickets desta view?" where N is the total (not just current page).
   - What's unclear: Whether bulk actions should apply to ALL matching tickets or just the visible page.
   - Recommendation: The banner should show total count. If user confirms "select all", the bulk action should use the view's filter criteria server-side (not pass all IDs). This prevents sending thousands of UUIDs and ensures consistency.

## Validation Architecture

### Test Framework
| Property | Value |
|----------|-------|
| Framework | vitest 4.0.18 + @testing-library/react 16.3.2 |
| Config file | `vitest.config.ts` |
| Quick run command | `npx vitest run --reporter=verbose` |
| Full suite command | `npx vitest run --reporter=verbose` |

### Phase Requirements to Test Map
| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| FILT-01 | Filter parsing from URL params | unit | `npx vitest run tests/filters/parse-filters.test.ts -t "parseFilters"` | No - Wave 0 |
| FILT-02 | Text search debounce and query | unit | `npx vitest run tests/filters/text-search.test.ts` | No - Wave 0 |
| FILT-04 | Saved view CRUD actions | unit | `npx vitest run tests/views/saved-views.test.ts` | No - Wave 0 |
| FILT-05 | View count query construction | unit | `npx vitest run tests/views/view-counts.test.ts` | No - Wave 0 |
| BULK-01 | Selection state hook (toggle, togglePage, clear) | unit | `npx vitest run tests/bulk/ticket-selection.test.ts` | No - Wave 0 |
| BULK-02 | Bulk status update action | unit | `npx vitest run tests/bulk/bulk-update.test.ts` | No - Wave 0 |
| SRCH-01 | Global search result grouping | unit | `npx vitest run tests/search/global-search.test.ts` | No - Wave 0 |
| SRCH-03 | FTS query construction | unit | `npx vitest run tests/search/fts-query.test.ts` | No - Wave 0 |

### Sampling Rate
- **Per task commit:** `npx vitest run --reporter=verbose`
- **Per wave merge:** `npx vitest run --reporter=verbose`
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps
- [ ] `tests/filters/parse-filters.test.ts` -- covers FILT-01 URL param parsing
- [ ] `tests/filters/text-search.test.ts` -- covers FILT-02 debounce behavior
- [ ] `tests/views/saved-views.test.ts` -- covers FILT-04 CRUD validation
- [ ] `tests/views/view-counts.test.ts` -- covers FILT-05 count query logic
- [ ] `tests/bulk/ticket-selection.test.ts` -- covers BULK-01 selection state
- [ ] `tests/bulk/bulk-update.test.ts` -- covers BULK-02/03/04 action schemas
- [ ] `tests/search/global-search.test.ts` -- covers SRCH-01 result grouping
- [ ] `tests/helpers/supabase-mock.ts` -- shared Supabase mock (may exist from Phase 1)

## Sources

### Primary (HIGH confidence)
- Project codebase: `src/types/tickets.ts`, `src/types/agent.ts`, `src/types/search.ts` -- existing type definitions
- Project codebase: `supabase/migrations/20260308000001_search_fts_columns.sql` -- FTS column definitions
- Project codebase: `supabase/migrations/20260308000002_global_search_rpc.sql` -- existing global_search RPC
- Project codebase: `supabase/migrations/20260305000001_core_tickets.sql` -- tickets schema and RLS
- Project codebase: `src/components/ui/command.tsx` -- existing cmdk wrapper (shadcn)
- Project codebase: `package.json` -- all library versions verified

### Secondary (MEDIUM confidence)
- [shadcn/ui Combobox docs](https://ui.shadcn.com/docs/components/radix/combobox) -- multi-select Popover+Command pattern
- [Supabase Full Text Search docs](https://supabase.com/docs/guides/database/full-text-search) -- FTS patterns
- [PostgreSQL ts_headline docs](https://www.postgresql.org/docs/current/textsearch-controls.html) -- snippet generation
- [cmdk GitHub](https://github.com/dip/cmdk) -- shouldFilter, keyboard nav, group behavior

### Tertiary (LOW confidence)
- None -- all findings verified against installed packages and codebase

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH -- all libraries already installed and verified in package.json
- Architecture: HIGH -- patterns derived from existing project code (types, migrations, shadcn components)
- Pitfalls: HIGH -- based on known cmdk behavior (shouldFilter), PostgreSQL FTS semantics, and standard React state management issues
- Database: HIGH -- existing migrations provide clear schema patterns to follow

**Research date:** 2026-03-10
**Valid until:** 2026-04-10 (stable stack, no fast-moving dependencies)
