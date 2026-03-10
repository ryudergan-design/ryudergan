'use client'

import { useState } from 'react'
import type { TicketComment } from '@/types/tickets'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Lock, ChevronDown, ChevronRight } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { AttachmentCard } from './attachment-card'

interface TimelineCommentProps {
  comment: TicketComment
}

function getInitials(name: string | undefined | null): string {
  if (!name) return '?'
  return name
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function TimelineComment({ comment }: TimelineCommentProps) {
  const [open, setOpen] = useState(true)

  const isInternal = comment.is_internal
  const authorName = comment.author?.full_name ?? 'Usuario'
  const avatarUrl = comment.author?.avatar_url

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div
        className={cn(
          'rounded-lg border p-4',
          isInternal
            ? 'bg-amber-50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-800'
            : 'bg-card'
        )}
      >
        {/* Header */}
        <div className="flex items-center gap-3">
          <CollapsibleTrigger className="flex-shrink-0">
            {open ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
          </CollapsibleTrigger>

          <Avatar className="h-8 w-8">
            {avatarUrl && <AvatarImage src={avatarUrl} alt={authorName} />}
            <AvatarFallback className="text-xs">
              {getInitials(authorName)}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 min-w-0">
            <span className="text-sm font-medium">{authorName}</span>
            <span className="ml-2 text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(comment.created_at), {
                addSuffix: true,
                locale: ptBR,
              })}
            </span>
          </div>

          {isInternal && (
            <div className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400">
              <Lock className="h-3 w-3" />
              <span>Nota interna</span>
            </div>
          )}
        </div>

        {/* Content */}
        <CollapsibleContent>
          <div
            className="mt-3 ml-11 prose prose-sm max-w-none text-sm"
            dangerouslySetInnerHTML={{ __html: comment.content }}
          />

          {/* Attachments */}
          {comment.attachment_paths && comment.attachment_paths.length > 0 && (
            <div className="mt-3 ml-11 flex flex-wrap gap-2">
              {comment.attachment_paths.map((path) => (
                <AttachmentCard key={path} path={path} />
              ))}
            </div>
          )}
        </CollapsibleContent>
      </div>
    </Collapsible>
  )
}
