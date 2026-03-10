'use client'

import * as React from 'react'
import { Search, X } from 'lucide-react'
import { useDebouncedCallback } from 'use-debounce'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { TICKET_STATUSES, TICKET_PRIORITIES } from '@/types/tickets'
import { useTicketFilters } from '@/hooks/use-ticket-filters'
import { MultiSelectFilter } from './multi-select-filter'
import { DateRangeFilter } from './date-range-filter'

interface TicketFiltersProps {
  agents: { value: string; label: string }[]
}

export function TicketFilters({ agents }: TicketFiltersProps) {
  const { filters, setFilter, clearFilters, hasActiveFilters } = useTicketFilters()
  const [searchValue, setSearchValue] = React.useState(filters.search ?? '')

  const debouncedSearch = useDebouncedCallback((value: string) => {
    setFilter('search', value || undefined)
  }, 300)

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchValue(value)
    debouncedSearch(value)
  }

  React.useEffect(() => {
    setSearchValue(filters.search ?? '')
  }, [filters.search])

  const statusOptions = TICKET_STATUSES.map((s) => ({
    value: s.value, label: s.label, color: s.color,
  }))

  const priorityOptions = TICKET_PRIORITIES.map((p) => ({
    value: p.value, label: p.label, color: p.color,
  }))

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar tickets..."
          value={searchValue}
          onChange={handleSearchChange}
          className="h-8 w-[200px] pl-8 text-xs"
        />
      </div>

      <MultiSelectFilter
        label="Status"
        options={statusOptions}
        selected={filters.status ?? []}
        onSelectionChange={(values) =>
          setFilter('status', values.length > 0 ? (values as any) : undefined)
        }
      />

      <MultiSelectFilter
        label="Prioridade"
        options={priorityOptions}
        selected={filters.priority ?? []}
        onSelectionChange={(values) =>
          setFilter('priority', values.length > 0 ? (values as any) : undefined)
        }
      />

      <MultiSelectFilter
        label="Atribuido"
        options={agents}
        selected={filters.assignedTo ?? []}
        onSelectionChange={(values) =>
          setFilter('assignedTo', values.length > 0 ? values : undefined)
        }
      />

      <DateRangeFilter
        dateFrom={filters.dateFrom ?? null}
        dateTo={filters.dateTo ?? null}
        onChange={(from, to) => {
          setFilter('dateFrom', from ?? undefined)
          setFilter('dateTo', to ?? undefined)
        }}
      />

      {hasActiveFilters && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="h-8 gap-1 text-xs text-muted-foreground hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
          Limpar filtros
        </Button>
      )}
    </div>
  )
}
