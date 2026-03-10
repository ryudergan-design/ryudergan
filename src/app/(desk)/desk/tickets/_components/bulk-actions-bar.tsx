"use client"

import { useState } from "react"
import { toast } from "sonner"
import { X, Loader2, ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { TICKET_STATUSES, TICKET_PRIORITIES } from "@/types/tickets"
import {
  bulkUpdateStatus,
  bulkUpdateAssignee,
  bulkUpdatePriority,
  bulkUpdateByFilter,
} from "@/lib/actions/bulk-tickets"
import type { UseTicketSelectionReturn } from "@/hooks/use-ticket-selection"
import type { ViewFilter } from "@/types/views"
import { cn } from "@/lib/utils"

interface BulkActionsBarProps {
  selection: UseTicketSelectionReturn
  totalInView: number
  currentFilters: ViewFilter
  agents: { value: string; label: string }[]
}

type PendingAction = {
  field: string
  label: string
  value: string
  execute: () => Promise<{ updated: number }>
}

export function BulkActionsBar({
  selection,
  totalInView,
  currentFilters,
  agents,
}: BulkActionsBarProps) {
  const { hasSelection, selectedCount, selectAllInView, selected, clear } =
    selection
  const [executing, setExecuting] = useState(false)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)
  const [statusOpen, setStatusOpen] = useState(false)
  const [assigneeOpen, setAssigneeOpen] = useState(false)
  const [priorityOpen, setPriorityOpen] = useState(false)

  const affectedCount = selectAllInView ? totalInView : selectedCount
  const ticketIds = Array.from(selected)

  const handleConfirm = async () => {
    if (!pendingAction) return
    setExecuting(true)
    try {
      const result = await pendingAction.execute()
      toast.success(`${result.updated} ticket(s) atualizado(s)`)
      clear()
    } catch (err: any) {
      toast.error(err?.message ?? "Erro ao atualizar tickets")
    } finally {
      setExecuting(false)
      setPendingAction(null)
    }
  }

  const createStatusAction = (status: string, label: string): PendingAction => ({
    field: "Status",
    label,
    value: label,
    execute: async () => {
      if (selectAllInView) {
        const r = await bulkUpdateByFilter({
          filters: currentFilters,
          update: { status: status as any },
        })
        if (r?.serverError) throw new Error(r.serverError)
        return { updated: r?.data?.updated ?? 0 }
      }
      const r = await bulkUpdateStatus({ ticketIds, status: status as any })
      if (r?.serverError) throw new Error(r.serverError)
      return { updated: r?.data?.updated ?? 0 }
    },
  })

  const createAssigneeAction = (agentId: string, agentName: string): PendingAction => ({
    field: "Atribuicao",
    label: agentName,
    value: agentName,
    execute: async () => {
      if (selectAllInView) {
        const r = await bulkUpdateByFilter({
          filters: currentFilters,
          update: { assigned_to: agentId },
        })
        if (r?.serverError) throw new Error(r.serverError)
        return { updated: r?.data?.updated ?? 0 }
      }
      const r = await bulkUpdateAssignee({ ticketIds, assignedTo: agentId })
      if (r?.serverError) throw new Error(r.serverError)
      return { updated: r?.data?.updated ?? 0 }
    },
  })

  const createPriorityAction = (priority: string, label: string): PendingAction => ({
    field: "Prioridade",
    label,
    value: label,
    execute: async () => {
      if (selectAllInView) {
        const r = await bulkUpdateByFilter({
          filters: currentFilters,
          update: { priority: priority as any },
        })
        if (r?.serverError) throw new Error(r.serverError)
        return { updated: r?.data?.updated ?? 0 }
      }
      const r = await bulkUpdatePriority({ ticketIds, priority: priority as any })
      if (r?.serverError) throw new Error(r.serverError)
      return { updated: r?.data?.updated ?? 0 }
    },
  })

  return (
    <>
      {/* Floating bar */}
      <div
        className={cn(
          "fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-lg border bg-background px-4 py-2.5 shadow-lg transition-transform duration-200",
          hasSelection ? "translate-y-0" : "translate-y-[calc(100%+2rem)]"
        )}
      >
        <span className="text-sm font-medium whitespace-nowrap">
          {affectedCount} selecionado(s)
        </span>

        <div className="h-4 w-px bg-border" />

        {/* Status */}
        <Popover open={statusOpen} onOpenChange={setStatusOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1">
              Status
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-1" align="start">
            {TICKET_STATUSES.map((s) => (
              <button
                key={s.value}
                onClick={() => {
                  setPendingAction(createStatusAction(s.value, s.label))
                  setStatusOpen(false)
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
              >
                <span className={cn("h-2 w-2 rounded-full", s.color)} />
                {s.label}
              </button>
            ))}
          </PopoverContent>
        </Popover>

        {/* Atribuir */}
        <Popover open={assigneeOpen} onOpenChange={setAssigneeOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1">
              Atribuir
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-1 max-h-60 overflow-y-auto" align="start">
            {agents.map((agent) => (
              <button
                key={agent.value}
                onClick={() => {
                  setPendingAction(createAssigneeAction(agent.value, agent.label))
                  setAssigneeOpen(false)
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
              >
                {agent.label}
              </button>
            ))}
            {agents.length === 0 && (
              <p className="px-2 py-1.5 text-sm text-muted-foreground">
                Nenhum agente disponivel
              </p>
            )}
          </PopoverContent>
        </Popover>

        {/* Prioridade */}
        <Popover open={priorityOpen} onOpenChange={setPriorityOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className="gap-1">
              Prioridade
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-48 p-1" align="start">
            {TICKET_PRIORITIES.map((p) => (
              <button
                key={p.value}
                onClick={() => {
                  setPendingAction(createPriorityAction(p.value, p.label))
                  setPriorityOpen(false)
                }}
                className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
              >
                <span className={cn("h-2 w-2 rounded-full", p.color)} />
                {p.label}
              </button>
            ))}
          </PopoverContent>
        </Popover>

        <div className="h-4 w-px bg-border" />

        {/* Cancel */}
        <Button
          variant="ghost"
          size="sm"
          onClick={clear}
          className="gap-1 text-muted-foreground"
        >
          <X className="h-3.5 w-3.5" />
          Cancelar
        </Button>
      </div>

      {/* Confirmation dialog */}
      <AlertDialog
        open={pendingAction !== null}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Alterar {pendingAction?.field} para {pendingAction?.value}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Esta acao afetara {affectedCount} ticket(s).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={executing}>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm} disabled={executing}>
              {executing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
