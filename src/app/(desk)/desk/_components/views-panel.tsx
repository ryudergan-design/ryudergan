'use client'

import { useEffect, useState } from 'react'
import {
  Inbox,
  User,
  AlertTriangle,
  ArrowUp,
  UserX,
  List,
} from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { createClient } from '@/lib/supabase/client'
import { getViewCounts, type ViewCounts } from '@/lib/queries/ticket-queries'
import { cn } from '@/lib/utils'
import { SavedViewsPanel } from '@/app/(desk)/desk/tickets/_components/saved-views-panel'
import { useTicketFilters } from '@/hooks/use-ticket-filters'

interface ViewsPanelProps {
  userId: string
  selectedView: string
  onSelectView: (view: string) => void
}

const views = [
  { id: 'inbox', label: 'Inbox', icon: Inbox, countKey: 'total' as const },
  {
    id: 'my-tickets',
    label: 'Meus Tickets',
    icon: User,
    countKey: 'myTickets' as const,
  },
  {
    id: 'past-due',
    label: 'Atrasados',
    icon: AlertTriangle,
    countKey: 'pastDue' as const,
  },
  {
    id: 'high-priority',
    label: 'Alta Prioridade',
    icon: ArrowUp,
    countKey: 'highPriority' as const,
  },
  {
    id: 'unassigned',
    label: 'Nao Atribuidos',
    icon: UserX,
    countKey: 'unassigned' as const,
  },
  { id: 'all-tickets', label: 'Todos', icon: List, countKey: null },
]

/**
 * Views panel -- shows default ticket views with badge counters.
 * Fetches counts from Supabase on mount via getViewCounts.
 */
export function ViewsPanel({
  userId,
  selectedView,
  onSelectView,
}: ViewsPanelProps) {
  const [counts, setCounts] = useState<ViewCounts | null>(null)
  const [loading, setLoading] = useState(true)

  const { filters } = useTicketFilters()

  useEffect(() => {
    let cancelled = false

    async function fetchCounts() {
      try {
        const supabase = createClient()
        const result = await getViewCounts(supabase, userId, filters.organization)
        if (!cancelled) {
          setCounts(result)
        }
      } catch (err) {
        console.error('[ViewsPanel] Failed to fetch counts:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchCounts()
    return () => {
      cancelled = true
    }
  }, [userId, filters.organization])

  return (
    <div className="flex h-full flex-col border-r bg-background">
      <div className="px-4 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Views
        </h2>
      </div>

      <nav className="flex-1 space-y-0.5 px-2">
        {views.map((view) => {
          const isActive = selectedView === view.id
          const count = view.countKey && counts ? counts[view.countKey] : null

          return (
            <button
              key={view.id}
              onClick={() => onSelectView(view.id)}
              className={cn(
                'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
              )}
            >
              <view.icon className="h-4 w-4 shrink-0" />
              <span className="flex-1 truncate text-left">{view.label}</span>
              {loading && view.countKey ? (
                <Skeleton className="h-5 w-8 rounded-full" />
              ) : count !== null && count !== undefined ? (
                <span className="min-w-[1.5rem] rounded-full bg-muted px-2 py-0.5 text-center text-xs font-medium text-muted-foreground">
                  {count}
                </span>
              ) : null}
            </button>
          )
        })}
      </nav>

      {/* Custom saved views */}
      <SavedViewsPanel userId={userId} />
    </div>
  )
}
