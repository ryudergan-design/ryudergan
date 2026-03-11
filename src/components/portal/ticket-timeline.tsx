'use client'

import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { User, Paperclip, MessageSquare, History } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { TimelineEntry, TICKET_STATUSES } from '@/types/tickets'
import { cn } from '@/lib/utils'

interface TicketTimelineProps {
  entries: TimelineEntry[]
}

export function TicketTimeline({ entries }: TicketTimelineProps) {
  if (entries.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        Nenhuma atividade registrada.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {entries.map((entry, index) => {
        const isComment = entry.type === 'comment'
        const date = new Date(entry.created_at)
        const formattedDate = format(date, "d 'de' MMMM 'às' HH:mm", { locale: ptBR })

        if (isComment) {
          return (
            <div key={entry.id} className="flex gap-4">
              <Avatar className="h-10 w-10 border mt-1">
                {entry.author?.avatar_url && (
                  <AvatarImage src={entry.author.avatar_url} alt={entry.author.full_name} />
                )}
                <AvatarFallback>
                  {entry.author?.full_name?.charAt(0) || <User className="h-4 w-4" />}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">
                    {entry.author?.full_name || 'Usuário'}
                  </span>
                  <span className="text-xs text-muted-foreground">{formattedDate}</span>
                </div>
                <div className="rounded-lg border bg-card p-4 text-sm whitespace-pre-wrap">
                  {entry.content}
                </div>
                {entry.attachment_paths && entry.attachment_paths.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {entry.attachment_paths.map((path) => {
                      const fileName = path.split('/').pop() || 'Arquivo'
                      // Using public URL construction - in production this might need signed URLs
                      const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/attachments/${path}`
                      
                      return (
                        <a
                          key={path}
                          href={publicUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 rounded-md border bg-muted/50 px-2.5 py-1.5 text-xs font-medium hover:bg-muted transition-colors"
                        >
                          <Paperclip className="h-3 w-3" />
                          <span className="truncate max-w-[200px]">{fileName}</span>
                        </a>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          )
        }

        // Event entry
        const getEventText = () => {
          if (entry.action === 'status_change') {
            const oldStatus = TICKET_STATUSES.find(s => s.value === entry.old_value)?.label || entry.old_value
            const newStatus = TICKET_STATUSES.find(s => s.value === entry.new_value)?.label || entry.new_value
            return (
              <>
                alterou o status de <span className="font-medium text-foreground">{oldStatus}</span> para <span className="font-medium text-foreground">{newStatus}</span>
              </>
            )
          }
          if (entry.action === 'priority_change') {
            return (
              <>
                alterou a prioridade de <span className="font-medium text-foreground">{entry.old_value}</span> para <span className="font-medium text-foreground">{entry.new_value}</span>
              </>
            )
          }
          if (entry.action === 'reopened') {
            return 'reabriu o chamado'
          }
          if (entry.action === 'resolved') {
            return 'resolveu o chamado'
          }
          if (entry.action === 'closed') {
            return 'encerrou o chamado'
          }
          
          return `${entry.action} ${entry.field_name || ''}`
        }

        return (
          <div key={entry.id} className="flex gap-4 items-center pl-4">
            <div className="h-10 w-10 flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-2">
              <span className="font-medium">{entry.actor?.full_name || 'Sistema'}</span>
              <span>{getEventText()}</span>
              <span>•</span>
              <span>{formattedDate}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
