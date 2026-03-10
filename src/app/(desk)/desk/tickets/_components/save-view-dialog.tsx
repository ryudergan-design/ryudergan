"use client"

import { useState } from "react"
import { toast } from "sonner"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Loader2 } from "lucide-react"
import { createView } from "@/lib/actions/saved-views"
import { TICKET_STATUSES, TICKET_PRIORITIES } from "@/types/tickets"
import type { ViewFilter } from "@/types/views"

interface SaveViewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentFilters: ViewFilter
  onSaved: () => void
}

function filterSummary(filters: ViewFilter): string {
  const parts: string[] = []

  if (filters.status && filters.status.length > 0) {
    const labels = filters.status.map(
      (s) => TICKET_STATUSES.find((t) => t.value === s)?.label ?? s
    )
    parts.push(`Status: ${labels.join(", ")}`)
  }

  if (filters.priority && filters.priority.length > 0) {
    const labels = filters.priority.map(
      (p) => TICKET_PRIORITIES.find((t) => t.value === p)?.label ?? p
    )
    parts.push(`Prioridade: ${labels.join(", ")}`)
  }

  if (filters.assignedTo && filters.assignedTo.length > 0) {
    parts.push(`Atribuido: ${filters.assignedTo.length} agente(s)`)
  }

  if (filters.dateFrom || filters.dateTo) {
    const range = [filters.dateFrom, filters.dateTo].filter(Boolean).join(" - ")
    parts.push(`Periodo: ${range}`)
  }

  if (filters.search) {
    parts.push(`Busca: "${filters.search}"`)
  }

  return parts.join(" | ")
}

export function SaveViewDialog({
  open,
  onOpenChange,
  currentFilters,
  onSaved,
}: SaveViewDialogProps) {
  const [name, setName] = useState("")
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!name.trim()) return
    setSaving(true)
    try {
      const result = await createView({ name: name.trim(), filters: currentFilters })
      if (result?.serverError) {
        toast.error(result.serverError)
        return
      }
      toast.success("View salva com sucesso")
      setName("")
      onOpenChange(false)
      onSaved()
    } catch {
      toast.error("Erro ao salvar view")
    } finally {
      setSaving(false)
    }
  }

  const summary = filterSummary(currentFilters)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Salvar como view</DialogTitle>
          <DialogDescription>
            Salve os filtros atuais como uma view personalizada.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <Input
            placeholder="Nome da view"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && name.trim()) handleSave()
            }}
            maxLength={100}
            autoFocus
          />

          {summary && (
            <div className="rounded-md border bg-muted/50 p-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">
                Filtros incluidos:
              </p>
              <div className="flex flex-wrap gap-1">
                {summary.split(" | ").map((part, i) => (
                  <Badge key={i} variant="secondary" className="text-xs">
                    {part}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={!name.trim() || saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
