import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeft, Clock, Calendar } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { TicketTimeline } from '@/components/portal/ticket-timeline'
import { TicketComposer } from '@/components/portal/ticket-composer'
import { CsatBanner } from '@/components/portal/csat-banner'
import { TICKET_STATUSES, TICKET_PRIORITIES, TimelineEntry } from '@/types/tickets'

interface TicketDetailPageProps {
  params: Promise<{ id: string }>
}

export default async function TicketDetailPage({ params }: TicketDetailPageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  // Fetch ticket with joins
  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .select(`
      *,
      category:categories(name, color),
      requester:user_profiles!requester_id(full_name)
    `)
    .eq('id', id)
    .single()

  if (ticketError || !ticket) {
    notFound()
  }

  // Authorization check
  if (ticket.requester_id !== user.id) {
    redirect('/portal/tickets')
  }

  // Fetch public comments
  const { data: comments } = await supabase
    .from('ticket_comments')
    .select('*, author:user_profiles!author_id(full_name)')
    .eq('ticket_id', id)
    .eq('is_internal', false)
    .order('created_at', { ascending: true })

  // Fetch history
  const { data: history } = await supabase
    .from('ticket_history')
    .select('*, actor:user_profiles!actor_id(full_name)')
    .eq('ticket_id', id)
    .order('created_at', { ascending: true })

  // Merge and sort timeline
  const timelineEntries: TimelineEntry[] = [
    ...(comments || []).map(c => ({ ...c, type: 'comment' as const })),
    ...(history || []).map(h => ({ ...h, type: 'event' as const }))
  ].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())

  // Fetch existing CSAT rating
  const { data: csatRating } = await supabase
    .from('csat_ratings')
    .select('*')
    .eq('ticket_id', id)
    .eq('user_id', user.id)
    .maybeSingle()

  const statusInfo = TICKET_STATUSES.find(s => s.value === ticket.status)
  const priorityInfo = TICKET_PRIORITIES.find(p => p.value === ticket.priority)

  return (
    <div className="container max-w-4xl py-8 space-y-8">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" asChild className="-ml-2 text-muted-foreground">
          <Link href="/portal/tickets">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para meus chamados
          </Link>
        </Button>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{ticket.title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={statusInfo?.color}>
              {statusInfo?.label || ticket.status}
            </Badge>
            <Badge variant="outline" className="capitalize">
              Prioridade: {priorityInfo?.label || ticket.priority}
            </Badge>
            {ticket.category && (
              <Badge variant="secondary" style={{ backgroundColor: ticket.category.color + '20', color: ticket.category.color, borderColor: ticket.category.color + '40' }}>
                {ticket.category.name}
              </Badge>
            )}
            <span className="text-sm text-muted-foreground ml-2">
              #{ticket.id.split('-')[0].toUpperCase()}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            Criado em {format(new Date(ticket.created_at), "d 'de' MMM, yyyy", { locale: ptBR })}
          </div>
          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            Atualizado {format(new Date(ticket.updated_at), "d 'de' MMM 'às' HH:mm", { locale: ptBR })}
          </div>
        </div>
      </div>

      <Separator />

      {ticket.status === 'resolved' && (
        <CsatBanner ticketId={id} existingRating={csatRating} />
      )}

      <div className="space-y-6">
        <h2 className="text-xl font-semibold">Atividade</h2>
        <TicketTimeline entries={timelineEntries} />
      </div>

      <Separator />

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Responder</h2>
        <TicketComposer ticketId={id} ticketStatus={ticket.status} />
      </div>
    </div>
  )
}
