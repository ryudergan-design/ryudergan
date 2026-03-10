'use client'

/**
 * Date range filter using Popover + Calendar in range mode.
 *
 * Shows a "Periodo" trigger button that turns blue when a range is set.
 * Inside the popover, a Calendar allows selecting from/to dates,
 * with a "Limpar" link to reset the selection.
 */

import * as React from 'react'
import { CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import type { DateRange } from 'react-day-picker'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'

interface DateRangeFilterProps {
  dateFrom: string | null
  dateTo: string | null
  onChange: (from: string | null, to: string | null) => void
}

export function DateRangeFilter({
  dateFrom,
  dateTo,
  onChange,
}: DateRangeFilterProps) {
  const [open, setOpen] = React.useState(false)

  const isActive = !!(dateFrom || dateTo)

  const selected: DateRange | undefined =
    dateFrom || dateTo
      ? {
          from: dateFrom ? new Date(dateFrom + 'T00:00:00') : undefined,
          to: dateTo ? new Date(dateTo + 'T00:00:00') : undefined,
        }
      : undefined

  const handleSelect = (range: DateRange | undefined) => {
    if (!range) {
      onChange(null, null)
      return
    }
    const from = range.from ? format(range.from, 'yyyy-MM-dd') : null
    const to = range.to ? format(range.to, 'yyyy-MM-dd') : null
    onChange(from, to)
  }

  const handleClear = () => {
    onChange(null, null)
  }

  const formatLabel = () => {
    if (!dateFrom && !dateTo) return null
    const parts: string[] = []
    if (dateFrom) parts.push(format(new Date(dateFrom + 'T00:00:00'), 'dd/MM', { locale: ptBR }))
    if (dateTo) parts.push(format(new Date(dateTo + 'T00:00:00'), 'dd/MM', { locale: ptBR }))
    return parts.join(' - ')
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            'inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors',
            'hover:bg-muted/50',
            isActive
              ? 'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-300'
              : 'border-border bg-background text-foreground'
          )}
        >
          <CalendarIcon className="h-4 w-4" />
          <span>Periodo</span>
          {isActive && (
            <Badge
              className="ml-0.5 h-5 rounded-full bg-blue-600 px-1.5 text-[10px] text-white"
            >
              {formatLabel()}
            </Badge>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="range"
          selected={selected}
          onSelect={handleSelect}
          locale={ptBR}
          numberOfMonths={1}
        />
        {isActive && (
          <div className="border-t px-3 py-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
              onClick={handleClear}
            >
              Limpar
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
