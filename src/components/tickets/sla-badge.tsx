'use client'

import * as React from 'react'
import { Pause } from 'lucide-react'
import { Progress } from '@/components/ui/progress'
import { useSlaCountdown } from '@/lib/sla/use-sla-countdown'
import { BusinessHours } from '@/lib/sla/sla-types'
import { cn } from '@/lib/utils'

interface SlaBadgeProps {
  dueAt: string | null
  totalMinutes: number | null
  pausedAt: string | null
  elapsedPaused: number | null
  businessHours: BusinessHours
  className?: string
}

export function SlaBadge({
  dueAt,
  totalMinutes,
  pausedAt,
  elapsedPaused,
  businessHours,
  className
}: SlaBadgeProps) {
  const progress = useSlaCountdown({
    dueAt,
    totalMinutes: totalMinutes || 0,
    pausedAt,
    elapsedPaused: elapsedPaused || 0,
    businessHours
  })

  if (!dueAt || !progress) {
    return null
  }

  const indicatorColors = {
    green: '[&>div]:bg-emerald-500',
    yellow: '[&>div]:bg-amber-500',
    red: '[&>div]:bg-red-500'
  }

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <div className="flex flex-col items-end gap-1">
        <div className="flex items-center gap-1">
          {progress.isPaused && (
            <Pause className="h-2.5 w-2.5 text-muted-foreground fill-muted-foreground" />
          )}
          <Progress 
            value={progress.percentRemaining} 
            className={cn('h-1 w-12', indicatorColors[progress.status])} 
          />
        </div>
        <span className={cn(
          'text-[9px] font-mono leading-none whitespace-nowrap',
          progress.status === 'red' ? 'text-red-600' : 'text-muted-foreground'
        )}>
          {progress.formattedTime}
        </span>
      </div>
    </div>
  )
}
