'use client'

import type { TicketHistoryEntry } from '@/types/tickets'
import {
  ArrowRight,
  UserCheck,
  Tag,
  AlertCircle,
  Settings,
} from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface TimelineEventProps {
  event: TicketHistoryEntry
}

const ACTION_ICONS: Record<string, typeof ArrowRight> = {
  status_changed: ArrowRight,
  assigned: UserCheck,
  tag_changed: Tag,
  priority_changed: AlertCircle,
}

function getFieldLabel(fieldName: string | null): string {
  if (!fieldName) return ''
  const labels: Record<string, string> = {
    status: 'status',
    priority: 'prioridade',
    assigned_to: 'responsavel',
    category_id: 'categoria',
    tags: 'tags',
    department_id: 'departamento',
  }
  return labels[fieldName] ?? fieldName
}

export function TimelineEvent({ event }: TimelineEventProps) {
  const actorName = event.actor?.full_name ?? 'Sistema'
  const Icon = ACTION_ICONS[event.action] ?? Settings

  let description: string
  if (event.field_name && event.old_value && event.new_value) {
    description = `${actorName} alterou ${getFieldLabel(event.field_name)} de "${event.old_value}" para "${event.new_value}"`
  } else if (event.field_name && event.new_value) {
    description = `${actorName} definiu ${getFieldLabel(event.field_name)} como "${event.new_value}"`
  } else {
    description = `${actorName} ${event.action}`
  }

  return (
    <div className="flex items-center gap-3 py-2 px-4">
      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted">
        <Icon className="h-3 w-3 text-muted-foreground" />
      </div>
      <p className="flex-1 text-xs text-muted-foreground">{description}</p>
      <span className="text-xs text-muted-foreground/60 flex-shrink-0">
        {formatDistanceToNow(new Date(event.created_at), {
          addSuffix: true,
          locale: ptBR,
        })}
      </span>
    </div>
  )
}
