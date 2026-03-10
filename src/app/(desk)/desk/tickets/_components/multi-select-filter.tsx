'use client'

/**
 * Reusable multi-select dropdown filter using Popover + Command.
 *
 * Shows a trigger button with the filter label. When values are selected,
 * the button gets blue styling and shows a badge with the count.
 * Inside the popover, a searchable command list lets users toggle options.
 */

import * as React from 'react'
import { Check } from 'lucide-react'

import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'

export interface FilterOption {
  value: string
  label: string
  color?: string
}

interface MultiSelectFilterProps {
  label: string
  options: FilterOption[]
  selected: string[]
  onSelectionChange: (values: string[]) => void
}

export function MultiSelectFilter({
  label,
  options,
  selected,
  onSelectionChange,
}: MultiSelectFilterProps) {
  const [open, setOpen] = React.useState(false)
  const isActive = selected.length > 0

  const handleToggle = (value: string) => {
    if (selected.includes(value)) {
      onSelectionChange(selected.filter((v) => v !== value))
    } else {
      onSelectionChange([...selected, value])
    }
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
          {label}
          {isActive && (
            <Badge
              className="ml-0.5 h-5 min-w-[20px] justify-center rounded-full bg-blue-600 px-1.5 text-[10px] text-white"
            >
              {selected.length}
            </Badge>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[220px] p-0" align="start">
        <Command>
          <CommandInput placeholder={`Buscar ${label.toLowerCase()}...`} />
          <CommandList>
            <CommandEmpty>Nenhum resultado.</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selected.includes(option.value)
                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => handleToggle(option.value)}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        isSelected ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {option.color && (
                      <span
                        className={cn(
                          'mr-2 h-2.5 w-2.5 shrink-0 rounded-full',
                          option.color
                        )}
                      />
                    )}
                    <span>{option.label}</span>
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
