'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getTickets } from '@/lib/queries/ticket-queries'
import type { TicketRow, TicketQueryParams } from '@/types/agent'
import type { TicketStatus } from '@/types/tickets'
import { TicketListItem } from './ticket-list-item'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { Search } from 'lucide-react'
import { TicketListSelectable } from '@/app/(desk)/desk/tickets/_components/ticket-list-selectable'
import { BulkActionsBar } from '@/app/(desk)/desk/tickets/_components/bulk-actions-bar'
import { TicketFilters } from '@/app/(desk)/desk/tickets/_components/ticket-filters'
import { useTicketSelection } from '@/hooks/use-ticket-selection'
import { useTicketFilters } from '@/hooks/use-ticket-filters'
import { getBusinessHours } from '@/lib/actions/admin-business-hours'
import type { BusinessHours } from '@/lib/sla/sla-types'

interface TicketListProps {
  userId: string
  selectedView: string
  selectedTicketId: string | null
  onSelectTicket: (id: string) => void
}

interface AgentOption {
  value: string
  label: string
}

function buildQueryParams(view: string, userId: string, search: string): TicketQueryParams {
  const base: TicketQueryParams = {
    page: 1,
    pageSize: 50,
    sortBy: 'created_at',
    sortOrder: 'desc',
    filters: {},
  }

  if (search) {
    base.filters.search = search
  }

  const activeStatuses: TicketStatus[] = ['open', 'in_progress', 'awaiting_client']

  switch (view) {
    case 'inbox':
      base.filters.statuses = activeStatuses
      break
    case 'my-tickets':
      base.filters.assignedTo = userId
      base.filters.statuses = activeStatuses
      break
    case 'past-due':
      base.filters.pastDue = true
      break
    case 'high-priority':
      base.filters.priorities = ['high', 'urgent']
      base.filters.statuses = activeStatuses
      break
    case 'unassigned':
      base.filters.assignedTo = null
      base.filters.statuses = activeStatuses
      break
    case 'all':
    case 'all-tickets':
    default:
      break
  }

  return base
}

export function TicketList({
  userId,
  selectedView,
  selectedTicketId,
  onSelectTicket,
}: TicketListProps) {
  const [tickets, setTickets] = useState<TicketRow[]>([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [agents, setAgents] = useState<AgentOption[]>([])
  const [businessHours, setBusinessHours] = useState<BusinessHours | null>(null)

  const { filters: urlFilters, hasActiveFilters } = useTicketFilters()

  const visibleIds = useMemo(() => tickets.map((t) => t.id), [tickets])
  const selection = useTicketSelection(visibleIds)

  // Fetch agents for filter dropdowns and bulk assign
  useEffect(() => {
    async function fetchAgents() {
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from('user_profiles')
          .select('user_id, full_name')
          .in('role', ['admin', 'atendente'])
        setAgents(
          (data ?? []).map((u: any) => ({
            value: u.user_id,
            label: u.full_name ?? u.user_id,
          }))
        )
      } catch {
        // silently ignore
      }
    }
    fetchAgents()
  }, [])

  // Fetch Business Hours for SLA badges
  useEffect(() => {
    async function fetchBH() {
      try {
        const bh = await getBusinessHours()
        setBusinessHours(bh as BusinessHours)
      } catch (err) {
        console.error('[TicketList] BH fetch error:', err)
      }
    }
    fetchBH()
  }, [])

  const fetchTickets = useCallback(async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const params = buildQueryParams(selectedView, userId, search)

      // Apply URL organization filter
      if (urlFilters.organization && urlFilters.organization !== 'all') {
        params.filters.organization = urlFilters.organization
      }

      // Merge URL filters with view-based filters
      if (urlFilters.status && urlFilters.status.length > 0) {
        params.filters.statuses = urlFilters.status as any
        params.filters.status = undefined 
      } else if (selectedView === 'inbox') {
        // Force active statuses for inbox if no URL status filter
        params.filters.statuses = ['open', 'in_progress', 'awaiting_client']
      }
      
      if (urlFilters.priority && urlFilters.priority.length > 0) {
        params.filters.priorities = urlFilters.priority as any
        params.filters.priority = undefined
      }

      if (urlFilters.assignedTo && urlFilters.assignedTo.length > 0) {
        const first = urlFilters.assignedTo[0]
        params.filters.assignedTo = first === 'unassigned' ? null : first
      }

      const result = await getTickets(supabase, params)
      setTickets(result.data)
      setCount(result.count)
    } catch (err) {
      console.error('[TicketList] fetch error:', err)
    } finally {
      setLoading(false)
    }
  }, [selectedView, userId, search, urlFilters])

  useEffect(() => {
    fetchTickets()
  }, [fetchTickets])

  // Re-fetch when window regains focus (catches new tickets from modal)
  useEffect(() => {
    const handler = () => fetchTickets()
    window.addEventListener('focus', handler)
    return () => window.removeEventListener('focus', handler)
  }, [fetchTickets])

  return (
    <div className="flex h-full flex-col relative">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-3 py-2.5">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-foreground">Tickets</h3>
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
            {count}
          </Badge>
        </div>
      </div>

      {/* Filters bar */}
      <div className="border-b px-3 py-2">
        <TicketFilters agents={agents} />
      </div>

      {/* Search */}
      <div className="border-b px-3 py-2">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-8 w-full rounded-md border border-input bg-transparent pl-8 pr-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
      </div>

      {/* List with selectable checkboxes */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="space-y-1 p-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="space-y-2 py-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
            Nenhum ticket encontrado
          </div>
        ) : (
          <TicketListSelectable
            tickets={tickets}
            selectedTicketId={selectedTicketId}
            onSelectTicket={onSelectTicket}
            selection={selection}
            totalInView={count}
            businessHours={businessHours}
          />
        )}
      </div>

      {/* Bulk actions floating bar */}
      <BulkActionsBar
        selection={selection}
        totalInView={count}
        currentFilters={urlFilters}
        agents={agents}
      />
    </div>
  )
}
