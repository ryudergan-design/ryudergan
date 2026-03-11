'use client'

import { useEffect, useState, useTransition } from 'react'
import { toast } from 'sonner'
import {
  ChevronDown,
  CalendarIcon,
  X,
  Plus,
  Search,
  Link2,
} from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { TICKET_STATUSES, TICKET_PRIORITIES } from '@/types/tickets'
import type { TicketDetail } from '@/types/agent'
import { createClient } from '@/lib/supabase/client'
import { updateTicket, addTicketRelation, removeTicketRelation } from '@/lib/actions/ticket-actions'
import { getBusinessHours } from '@/lib/actions/admin-business-hours'
import { SlaDetailSection } from '@/components/tickets/sla-detail-section'
import type { BusinessHours } from '@/lib/sla/sla-types'
import { cn } from '@/lib/utils'

interface TicketSidebarProps {
  ticket: TicketDetail
  onUpdated: () => void
}

interface OptionItem {
  id: string
  name: string
}

interface RelatedTicket {
  id: string
  ticket_id: string
  related_ticket_id: string
  relation_type: string
  related_ticket: { id: string; title: string } | null
}

export function TicketSidebar({ ticket, onUpdated }: TicketSidebarProps) {
  const [mounted, setMounted] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [agents, setAgents] = useState<OptionItem[]>([])
  const [categories, setCategories] = useState<OptionItem[]>([])
  const [departments, setDepartments] = useState<OptionItem[]>([])
  const [relatedTickets, setRelatedTickets] = useState<RelatedTicket[]>([])
  const [businessHours, setBusinessHours] = useState<BusinessHours | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  const supabase = createClient()
  const [tagInput, setTagInput] = useState('')
  const [tagSuggestions, setTagSuggestions] = useState<string[]>([])

  const [showRelatedSearch, setShowRelatedSearch] = useState(false)
  const [relatedSearch, setRelatedSearch] = useState('')
  const [relatedSearchResults, setRelatedSearchResults] = useState<{ id: string; title: string }[]>([])

  // Load dropdown options
  useEffect(() => {
    async function loadOptions() {
      const [agentsRes, catsRes, deptsRes, bh] = await Promise.all([
        supabase
          .from('user_profiles')
          .select('user_id, full_name')
          .in('role', ['admin', 'atendente'])
          .order('full_name'),
        supabase.from('categories').select('id, name').order('name'),
        supabase.from('departments').select('id, name').order('name'),
        getBusinessHours()
      ])

      if (agentsRes.data) {
        setAgents(agentsRes.data.map((a) => ({ id: a.user_id, name: a.full_name })))
      }
      if (catsRes.data) {
        setCategories(catsRes.data.map((c) => ({ id: c.id, name: c.name })))
      }
      if (deptsRes.data) {
        setDepartments(deptsRes.data.map((d) => ({ id: d.id, name: d.name })))
      }
      if (bh) {
        setBusinessHours(bh as BusinessHours)
      }
    }
    loadOptions()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load related tickets
  useEffect(() => {
    async function loadRelations() {
      const { data } = await supabase
        .from('ticket_relations')
        .select('id, ticket_id, related_ticket_id, relation_type, related_ticket:tickets!ticket_relations_related_ticket_id_fkey(id, title)')
        .eq('ticket_id', ticket.id)

      if (data) {
        setRelatedTickets(data as unknown as RelatedTicket[])
      }
    }
    loadRelations()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ticket.id])

  // Handle field updates
  function handleUpdate(field: string, value: unknown) {
    startTransition(async () => {
      const result = await updateTicket({ id: ticket.id, [field]: value })
      if (result?.serverError) {
        toast.error(result.serverError)
      } else {
        toast.success('Ticket atualizado')
        onUpdated()
      }
    })
  }

  // Tag management
  async function handleAddTag() {
    const tag = tagInput.trim().toLowerCase()
    if (!tag || (ticket.tags ?? []).includes(tag)) {
      setTagInput('')
      return
    }
    const newTags = [...(ticket.tags ?? []), tag]
    setTagInput('')
    handleUpdate('tags', newTags)
  }

  function handleRemoveTag(tag: string) {
    const newTags = (ticket.tags ?? []).filter((t) => t !== tag)
    handleUpdate('tags', newTags)
  }

  // Tag autocomplete
  useEffect(() => {
    if (!tagInput.trim()) {
      setTagSuggestions([])
      return
    }
    const timer = setTimeout(async () => {
      const { data } = await supabase.rpc('get_distinct_tags', {})
        .then(() => {
          // Fallback: query raw if RPC doesn't exist
          return supabase
            .from('tickets')
            .select('tags')
            .not('tags', 'is', null)
            .limit(100)
        })

      if (data) {
        const allTags = new Set<string>()
        for (const row of data) {
          if (Array.isArray(row.tags)) {
            for (const t of row.tags) allTags.add(t)
          }
        }
        const filtered = Array.from(allTags)
          .filter((t) => t.includes(tagInput.trim().toLowerCase()))
          .filter((t) => !(ticket.tags ?? []).includes(t))
          .slice(0, 5)
        setTagSuggestions(filtered)
      }
    }, 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tagInput])

  // Related ticket search
  useEffect(() => {
    if (!relatedSearch.trim()) {
      setRelatedSearchResults([])
      return
    }
    const timer = setTimeout(async () => {
      const { data } = await supabase
        .from('tickets')
        .select('id, title')
        .ilike('title', `%${relatedSearch}%`)
        .neq('id', ticket.id)
        .limit(5)

      if (data) {
        setRelatedSearchResults(data)
      }
    }, 300)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [relatedSearch])

  async function handleAddRelation(relatedId: string) {
    const result = await addTicketRelation({
      ticket_id: ticket.id,
      related_ticket_id: relatedId,
      relation_type: 'related',
    })
    if (result?.serverError) {
      toast.error(result.serverError)
    } else {
      toast.success('Relacao adicionada')
      setShowRelatedSearch(false)
      setRelatedSearch('')
      // Reload relations
      const { data } = await supabase
        .from('ticket_relations')
        .select('id, ticket_id, related_ticket_id, relation_type, related_ticket:tickets!ticket_relations_related_ticket_id_fkey(id, title)')
        .eq('ticket_id', ticket.id)
      if (data) setRelatedTickets(data as unknown as RelatedTicket[])
    }
  }

  async function handleRemoveRelation(relationId: string) {
    const result = await removeTicketRelation({ id: relationId })
    if (result?.serverError) {
      toast.error(result.serverError)
    } else {
      toast.success('Relacao removida')
      setRelatedTickets((prev) => prev.filter((r) => r.id !== relationId))
    }
  }

  if (!mounted) return null

  return (
    <div className="flex h-full w-[280px] shrink-0 flex-col overflow-y-auto border-l bg-muted/30">
      {/* Properties section */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-semibold uppercase text-muted-foreground hover:bg-accent/50">
          Propriedades
          <ChevronDown className="h-3.5 w-3.5" />
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-3 px-4 pb-4">
          {/* Status */}
          <div>
            <label className="text-[11px] text-muted-foreground">Status</label>
            <Select
              value={ticket.status}
              onValueChange={(v) => handleUpdate('status', v)}
              disabled={isPending}
            >
              <SelectTrigger className="mt-1 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TICKET_STATUSES.map((s) => (
                  <SelectItem key={s.value} value={s.value} className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full', s.color)} />
                      {s.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Priority */}
          <div>
            <label className="text-[11px] text-muted-foreground">Prioridade</label>
            <Select
              value={ticket.priority}
              onValueChange={(v) => handleUpdate('priority', v)}
              disabled={isPending}
            >
              <SelectTrigger className="mt-1 h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TICKET_PRIORITIES.map((p) => (
                  <SelectItem key={p.value} value={p.value} className="text-xs">
                    <div className="flex items-center gap-2">
                      <span className={cn('h-2 w-2 rounded-full', p.color)} />
                      {p.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Assignee */}
          <div>
            <label className="text-[11px] text-muted-foreground">Atribuido</label>
            <Select
              value={ticket.assigned_to ?? '_none'}
              onValueChange={(v) => handleUpdate('assigned_to', v === '_none' ? null : v)}
              disabled={isPending}
            >
              <SelectTrigger className="mt-1 h-8 text-xs">
                <SelectValue placeholder="Nao atribuido" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_none" className="text-xs">
                  Nao atribuido
                </SelectItem>
                {agents.map((a) => (
                  <SelectItem key={a.id} value={a.id} className="text-xs">
                    {a.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Category */}
          <div>
            <label className="text-[11px] text-muted-foreground">Categoria</label>
            <Select
              value={ticket.category_id ?? '_none'}
              onValueChange={(v) => handleUpdate('category_id', v === '_none' ? null : v)}
              disabled={isPending}
            >
              <SelectTrigger className="mt-1 h-8 text-xs">
                <SelectValue placeholder="Sem categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_none" className="text-xs">
                  Sem categoria
                </SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id} className="text-xs">
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Department */}
          <div>
            <label className="text-[11px] text-muted-foreground">Departamento</label>
            <Select
              value={ticket.department_id ?? '_none'}
              onValueChange={(v) => handleUpdate('department_id', v === '_none' ? null : v)}
              disabled={isPending}
            >
              <SelectTrigger className="mt-1 h-8 text-xs">
                <SelectValue placeholder="Sem departamento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_none" className="text-xs">
                  Sem departamento
                </SelectItem>
                {departments.map((d) => (
                  <SelectItem key={d.id} value={d.id} className="text-xs">
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Due Date */}
          <div>
            <label className="text-[11px] text-muted-foreground">Data Limite</label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'mt-1 h-8 w-full justify-start text-xs font-normal',
                    !ticket.due_at && 'text-muted-foreground'
                  )}
                  disabled={isPending}
                >
                  <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                  {ticket.due_at
                    ? new Date(ticket.due_at).toLocaleDateString('pt-BR')
                    : 'Sem data limite'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={ticket.due_at ? new Date(ticket.due_at) : undefined}
                  onSelect={(date) =>
                    handleUpdate('due_at', date ? date.toISOString() : null)
                  }
                />
              </PopoverContent>
            </Popover>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* SLA section */}
      {businessHours && (
        <SlaDetailSection 
          ticket={ticket} 
          slaPolicy={(ticket as any).sla_policy}
          businessHours={businessHours}
        />
      )}

      {/* Tags section */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between border-t px-4 py-2.5 text-xs font-semibold uppercase text-muted-foreground hover:bg-accent/50">
          Tags
          <ChevronDown className="h-3.5 w-3.5" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-4">
          {/* Existing tags */}
          <div className="flex flex-wrap gap-1.5 mb-2">
            {(ticket.tags ?? []).map((tag) => (
              <Badge key={tag} variant="secondary" className="text-[10px] gap-1 pr-1">
                {tag}
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="ml-0.5 rounded-full hover:bg-destructive/20"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>

          {/* Add tag input */}
          <div className="relative">
            <input
              type="text"
              placeholder="Adicionar tag..."
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddTag()
                }
              }}
              className="h-7 w-full rounded border border-input bg-transparent px-2 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
            {tagSuggestions.length > 0 && (
              <div className="absolute top-full left-0 z-10 mt-1 w-full rounded-md border bg-popover p-1 shadow-md">
                {tagSuggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setTagInput(s)
                      handleAddTag()
                    }}
                    className="block w-full rounded-sm px-2 py-1 text-left text-xs hover:bg-accent"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>

      {/* Related tickets section */}
      <Collapsible defaultOpen>
        <CollapsibleTrigger className="flex w-full items-center justify-between border-t px-4 py-2.5 text-xs font-semibold uppercase text-muted-foreground hover:bg-accent/50">
          Tickets Relacionados
          <ChevronDown className="h-3.5 w-3.5" />
        </CollapsibleTrigger>
        <CollapsibleContent className="px-4 pb-4">
          {/* Existing relations */}
          <div className="space-y-1.5 mb-2">
            {relatedTickets.map((rel) => (
              <div
                key={rel.id}
                className="flex items-center gap-2 rounded border px-2 py-1.5 text-xs"
              >
                <Link2 className="h-3 w-3 shrink-0 text-muted-foreground" />
                <span className="flex-1 truncate">
                  {rel.related_ticket?.title ?? rel.related_ticket_id.slice(0, 8)}
                </span>
                <Badge variant="outline" className="text-[9px] px-1 py-0 h-3.5">
                  {rel.relation_type}
                </Badge>
                <button
                  type="button"
                  onClick={() => handleRemoveRelation(rel.id)}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          {/* Add relation */}
          {showRelatedSearch ? (
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Buscar ticket..."
                  value={relatedSearch}
                  onChange={(e) => setRelatedSearch(e.target.value)}
                  autoFocus
                  className="h-7 w-full rounded border border-input bg-transparent pl-7 pr-2 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
              {relatedSearchResults.length > 0 && (
                <div className="absolute top-full left-0 z-10 mt-1 w-full rounded-md border bg-popover p-1 shadow-md">
                  {relatedSearchResults.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleAddRelation(t.id)}
                      className="block w-full rounded-sm px-2 py-1 text-left text-xs hover:bg-accent truncate"
                    >
                      <span className="font-mono text-muted-foreground">
                        #{t.id.slice(0, 6)}
                      </span>{' '}
                      {t.title}
                    </button>
                  ))}
                </div>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowRelatedSearch(false)
                  setRelatedSearch('')
                }}
                className="mt-1 h-6 text-[10px]"
              >
                Cancelar
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowRelatedSearch(true)}
              className="h-7 w-full text-xs gap-1"
            >
              <Plus className="h-3 w-3" />
              Adicionar relacao
            </Button>
          )}
        </CollapsibleContent>
      </Collapsible>
    </div>
  )
}
