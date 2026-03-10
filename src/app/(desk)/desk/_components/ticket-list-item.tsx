'use client'

import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { TICKET_STATUSES, TICKET_PRIORITIES } from '@/types/tickets'
import type { TicketRow } from '@/types/agent'
import { cn } from '@/lib/utils'

interface TicketListItemProps {
  ticket: TicketRow
  isSelected: boolean
  onSelect: (id: string) => void
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function TicketListItem({ ticket, isSelected, onSelect }: TicketListItemProps) {
  const statusMeta = TICKET_STATUSES.find((s) => s.value === ticket.status)
  const priorityMeta = TICKET_PRIORITIES.find((p) => p.value === ticket.priority)

  const relativeDate = formatDistanceToNow(new Date(ticket.created_at), {
    locale: ptBR,
    addSuffix: true,
  })

  return (
    <button
      type="button"
      onClick={() => onSelect(ticket.id)}
      className={cn(
        'w-full text-left px-3 py-2.5 border-b border-border transition-colors hover:bg-accent/50',
        isSelected && 'bg-accent'
      )}
    >
      {/* Top row: title + date */}
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-foreground line-clamp-1 flex-1">
          {ticket.title}
        </h4>
        <span className="text-[11px] text-muted-foreground whitespace-nowrap shrink-0">
          {relativeDate}
        </span>
      </div>

      {/* Bottom row: ID, status, priority, assignee */}
      <div className="mt-1.5 flex items-center gap-2">
        <span className="text-[11px] text-muted-foreground font-mono">
          #{ticket.id.slice(0, 6)}
        </span>

        {statusMeta && (
          <Badge
            variant="secondary"
            className="text-[10px] px-1.5 py-0 h-4 font-normal"
          >
            <span className={cn('inline-block h-1.5 w-1.5 rounded-full mr-1', statusMeta.color)} />
            {statusMeta.label}
          </Badge>
        )}

        {priorityMeta && (
          <span
            className={cn('inline-block h-2 w-2 rounded-full shrink-0', priorityMeta.color)}
            title={priorityMeta.label}
          />
        )}

        <div className="flex-1" />

        {ticket.assignee && (
          <Avatar className="h-5 w-5">
            {ticket.assignee.avatar_url && (
              <AvatarImage src={ticket.assignee.avatar_url} alt={ticket.assignee.full_name} />
            )}
            <AvatarFallback className="text-[9px]">
              {getInitials(ticket.assignee.full_name)}
            </AvatarFallback>
          </Avatar>
        )}
      </div>
    </button>
  )
}
