'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getTicketDetail } from '@/lib/queries/ticket-queries'
import type { TicketDetail as TicketDetailType } from '@/types/agent'
import { TICKET_STATUSES } from '@/types/tickets'
import { TicketSidebar } from './ticket-sidebar'
import { Timeline } from '@/components/timeline/timeline'
import { Composer } from '@/components/composer/composer'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { 
  AlertCircle, 
  MoreHorizontal, 
  BookOpen,
  Loader2 
} from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { createArticleFromTicket } from '@/lib/actions/knowledge'

interface TicketDetailProps {
  ticketId: string
}

export function TicketDetail({ ticketId }: TicketDetailProps) {
  const router = useRouter()
  const [ticket, setTicket] = useState<TicketDetailType | null>(null)
  const [loading, setLoading] = useState(true)
  const [creatingKb, setCreatingKb] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleCreateKb = async () => {
    if (!ticket) return
    
    setCreatingKb(true)
    try {
      const result = await createArticleFromTicket({ ticketId: ticket.id })
      
      // Handle next-safe-action response
      if (result && 'data' in result && result.data) {
        toast.success('Artigo criado! Redirecionando para o editor...')
        router.push(`/desk/knowledge/${result.data.id}/edit`)
      } else {
        toast.error('Erro ao criar artigo')
      }
    } catch (err) {
      console.error('[TicketDetail] KB creation error:', err)
      toast.error('Erro ao processar solicitação')
    } finally {
      setCreatingKb(false)
    }
  }

  const fetchTicket = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const supabase = createClient()
      const data = await getTicketDetail(supabase, ticketId)
      if (!data) {
        setError('Ticket nao encontrado')
      } else {
        setTicket(data)
      }
    } catch (err) {
      console.error('[TicketDetail] fetch error:', err)
      setError('Erro ao carregar ticket')
    } finally {
      setLoading(false)
    }
  }, [ticketId])

  useEffect(() => {
    fetchTicket()
  }, [fetchTicket])

  if (loading) {
    return (
      <div className="flex h-full">
        <div className="flex-1 p-6 space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/4" />
          <div className="mt-8 space-y-3">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
        <div className="w-[280px] border-l p-4 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="h-3 w-16 mb-1" />
              <Skeleton className="h-8 w-full" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error || !ticket) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex items-center gap-2 text-destructive">
          <AlertCircle className="h-5 w-5" />
          <span className="text-sm">{error ?? 'Ticket nao encontrado'}</span>
        </div>
      </div>
    )
  }

  const statusMeta = TICKET_STATUSES.find((s) => s.value === ticket.status)

  return (
    <div className="flex h-full">
      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Ticket header */}
        <div className="border-b px-6 py-4 flex items-center justify-between">
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-foreground">
                {ticket.title}
              </h2>
              {statusMeta && (
                <Badge variant="secondary" className="text-xs">
                  <span className={cn('h-2 w-2 rounded-full mr-1.5', statusMeta.color)} />
                  {statusMeta.label}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-xs text-muted-foreground font-mono">
              #{ticket.id.slice(0, 8)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8" disabled={creatingKb}>
                  {creatingKb ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={handleCreateKb} disabled={creatingKb}>
                  <BookOpen className="mr-2 h-4 w-4" />
                  <span>Adicionar ao KB</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Timeline + Composer */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Ticket description */}
          {ticket.description && (
            <div className="mb-6 rounded-lg border bg-card p-4">
              <p className="text-sm text-foreground whitespace-pre-wrap">
                {ticket.description}
              </p>
            </div>
          )}

          <Timeline
            comments={ticket.comments}
            history={ticket.history}
          />
        </div>

        {/* Composer fixed at bottom */}
        <div className="flex-shrink-0">
          <Composer
            ticketId={ticket.id}
            requesterEmail={ticket.requester?.full_name}
            onCommentAdded={fetchTicket}
          />
        </div>
      </div>

      {/* Properties sidebar */}
      <TicketSidebar ticket={ticket} onUpdated={fetchTicket} />
    </div>
  )
}
