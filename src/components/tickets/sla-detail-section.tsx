'use client'

import * as React from 'react'
import { ChevronDown, Pause, Clock } from 'lucide-react'
import { 
  Collapsible, 
  CollapsibleContent, 
  CollapsibleTrigger 
} from '@/components/ui/collapsible'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { useSlaCountdown } from '@/lib/sla/use-sla-countdown'
import { BusinessHours, SlaProgress } from '@/lib/sla/sla-types'
import { cn } from '@/lib/utils'

interface SlaDetailSectionProps {
  ticket: {
    sla_policy_id: string | null
    sla_response_due_at: string | null
    sla_resolution_due_at: string | null
    sla_total_response_minutes: number | null
    sla_total_resolution_minutes: number | null
    sla_paused_at: string | null
    sla_elapsed_paused: number | null
    sla_response_status: string | null
    sla_resolution_status: string | null
  }
  slaPolicy?: {
    name: string
  } | null
  businessHours: BusinessHours
  defaultOpen?: boolean
}

function SlaRow({ 
  label, 
  dueAt, 
  totalMinutes, 
  pausedAt, 
  elapsedPaused, 
  businessHours 
}: { 
  label: string
  dueAt: string | null
  totalMinutes: number | null
  pausedAt: string | null
  elapsedPaused: number | null
  businessHours: BusinessHours
}) {
  const progress = useSlaCountdown({
    dueAt,
    totalMinutes: totalMinutes || 0,
    pausedAt,
    elapsedPaused: elapsedPaused || 0,
    businessHours
  })

  if (!dueAt || !progress) return null

  const indicatorColors = {
    green: '[&>div]:bg-emerald-500',
    yellow: '[&>div]:bg-amber-500',
    red: '[&>div]:bg-red-500'
  }

  const textColors = {
    green: 'text-emerald-600',
    yellow: 'text-amber-600',
    red: 'text-red-600'
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground font-medium">{label}</span>
        <span className={cn('font-mono font-semibold', textColors[progress.status])}>
          {progress.formattedTime}
        </span>
      </div>
      <Progress 
        value={progress.percentRemaining} 
        className={cn('h-2', indicatorColors[progress.status])} 
      />
    </div>
  )
}

export function SlaDetailSection({
  ticket,
  slaPolicy,
  businessHours,
  defaultOpen = true
}: SlaDetailSectionProps) {
  const [isOpen, setIsOpen] = React.useState(defaultOpen)

  if (!ticket.sla_policy_id) {
    return (
      <div className="px-4 py-3 border-t border-border">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">SLA</h4>
        <p className="text-xs text-muted-foreground italic">Nenhuma política de SLA atribuída</p>
      </div>
    )
  }

  const formatDays = (days: number[]) => {
    if (days.length === 5 && days.includes(1) && days.includes(5)) return 'Seg-Sex'
    if (days.length === 7) return 'Todos os dias'
    return days.map(d => ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][d]).join(', ')
  }

  const formatTime = (h: number, m: number) => {
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`
  }

  const isPaused = !!ticket.sla_paused_at

  return (
    <div className="border-t border-border">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger className="flex items-center justify-between w-full px-4 py-3 text-left">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">SLA</h4>
          <div className="flex items-center gap-2">
            {isPaused && (
              <Badge variant="secondary" className="h-5 px-1.5 py-0 text-[10px] font-normal gap-1">
                <Pause className="h-2.5 w-2.5" />
                Pausado
              </Badge>
            )}
            <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', isOpen && 'rotate-180')} />
          </div>
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-4 space-y-4">
          <SlaRow 
            label="Tempo de Resposta"
            dueAt={ticket.sla_response_due_at}
            totalMinutes={ticket.sla_total_response_minutes}
            pausedAt={ticket.sla_paused_at}
            elapsedPaused={ticket.sla_elapsed_paused}
            businessHours={businessHours}
          />
          <SlaRow 
            label="Tempo de Resolução"
            dueAt={ticket.sla_resolution_due_at}
            totalMinutes={ticket.sla_total_resolution_minutes}
            pausedAt={ticket.sla_paused_at}
            elapsedPaused={ticket.sla_elapsed_paused}
            businessHours={businessHours}
          />

          <div className="pt-2 border-t border-border/50 flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span className="font-medium text-foreground">Política:</span>
              <span>{slaPolicy?.name || 'Carregando...'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Clock className="h-3 w-3" />
              <span>
                {formatDays(businessHours.working_days)} {formatTime(businessHours.start_hour, businessHours.start_minute)} - {formatTime(businessHours.end_hour, businessHours.end_minute)}
              </span>
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
