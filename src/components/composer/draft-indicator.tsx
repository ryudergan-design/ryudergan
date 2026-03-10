'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DraftIndicatorProps {
  saved: boolean
}

export function DraftIndicator({ saved }: DraftIndicatorProps) {
  if (!saved) return null

  return (
    <div
      className={cn(
        'flex items-center gap-1 text-xs text-muted-foreground',
        'animate-in fade-in duration-300'
      )}
    >
      <Check className="h-3 w-3" />
      <span>Rascunho salvo</span>
    </div>
  )
}
