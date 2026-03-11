"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import type { TicketRow } from "@/types/agent"
import type { UseTicketSelectionReturn } from "@/hooks/use-ticket-selection"
import { cn } from "@/lib/utils"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale/pt-BR"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { TICKET_STATUSES, TICKET_PRIORITIES } from "@/types/tickets"
import { SlaBadge } from "@/components/tickets/sla-badge"
import type { BusinessHours } from "@/lib/sla/sla-types"

interface TicketListSelectableProps {
  tickets: TicketRow[]
  selectedTicketId?: string | null
  onSelectTicket: (id: string) => void
  selection: UseTicketSelectionReturn
  totalInView: number
  businessHours: BusinessHours | null
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function TicketListSelectable({
  tickets,
  selectedTicketId,
  onSelectTicket,
  selection,
  totalInView,
  businessHours,
}: TicketListSelectableProps) {
  const {
    selected,
    selectAllInView,
    toggle,
    togglePage,
    isAllPageSelected,
    hasSelection,
    setSelectAllInView,
    clear,
  } = selection

  return (
    <div className="flex flex-col">
      {/* Header with select-all checkbox */}
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <Checkbox
          checked={
            isAllPageSelected ? true : hasSelection ? "indeterminate" : false
          }
          onCheckedChange={() => togglePage()}
          aria-label="Selecionar todos"
        />
        <span className="text-xs text-muted-foreground">
          {hasSelection
            ? `${selected.size} selecionado(s)`
            : "Selecionar todos"}
        </span>
      </div>

      {/* Gmail-style "select all in view" banner */}
      {isAllPageSelected && !selectAllInView && totalInView > tickets.length && (
        <div className="flex items-center justify-center gap-2 border-b bg-blue-50 dark:bg-blue-950/30 px-3 py-1.5 text-xs">
          <span className="text-muted-foreground">
            Todos os {tickets.length} tickets desta pagina selecionados.
          </span>
          <Button
            variant="link"
            size="sm"
            className="h-auto p-0 text-xs"
            onClick={() => setSelectAllInView(true)}
          >
            Selecionar todos os {totalInView} tickets desta view?
          </Button>
        </div>
      )}

      {selectAllInView && (
        <div className="flex items-center justify-center gap-2 border-b bg-blue-50 dark:bg-blue-950/30 px-3 py-1.5 text-xs">
          <span className="text-muted-foreground">
            Todos os {totalInView} tickets desta view selecionados.
          </span>
          <Button
            variant="link"
            size="sm"
            className="h-auto p-0 text-xs"
            onClick={clear}
          >
            Limpar selecao
          </Button>
        </div>
      )}

      {/* Ticket rows */}
      {tickets.map((ticket) => {
        const isChecked = selected.has(ticket.id)
        const isDetailSelected = selectedTicketId === ticket.id
        const statusMeta = TICKET_STATUSES.find((s) => s.value === ticket.status)
        const priorityMeta = TICKET_PRIORITIES.find((p) => p.value === ticket.priority)
        const relativeDate = formatDistanceToNow(new Date(ticket.created_at), {
          locale: ptBR,
          addSuffix: true,
        })

        return (
          <div
            key={ticket.id}
            className={cn(
              "flex items-start gap-2 border-b border-border px-3 py-2.5 transition-colors hover:bg-accent/50",
              isDetailSelected && "bg-accent",
              isChecked && "bg-blue-50/50 dark:bg-blue-950/20"
            )}
          >
            <div className="pt-0.5 shrink-0">
              <Checkbox
                checked={isChecked}
                onCheckedChange={() => toggle(ticket.id)}
                aria-label={`Selecionar ticket ${ticket.title}`}
              />
            </div>

            <button
              type="button"
              className="flex-1 text-left min-w-0"
              onClick={() => onSelectTicket(ticket.id)}
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-medium text-foreground line-clamp-1 flex-1">
                  {ticket.title}
                </h4>
                {businessHours && ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                  <SlaBadge 
                    dueAt={ticket.sla_response_due_at || ticket.sla_resolution_due_at || null}
                    totalMinutes={ticket.sla_total_response_minutes || ticket.sla_total_resolution_minutes || 60}
                    pausedAt={ticket.sla_paused_at || null}
                    elapsedPaused={ticket.sla_elapsed_paused || 0}
                    businessHours={businessHours}
                  />
                )}
              </div>

              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-[11px] text-muted-foreground font-mono">
                  #{ticket.id.slice(0, 6)}
                </span>
                {statusMeta && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-normal">
                    <span className={cn("inline-block h-1.5 w-1.5 rounded-full mr-1", statusMeta.color)} />
                    {statusMeta.label}
                  </Badge>
                )}
                {priorityMeta && (
                  <span
                    className={cn("inline-block h-2 w-2 rounded-full shrink-0", priorityMeta.color)}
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
          </div>
        )
      })}
    </div>
  )
}
