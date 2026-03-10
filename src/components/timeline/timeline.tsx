'use client'

import { useEffect, useRef, useMemo } from 'react'
import type { TicketComment, TicketHistoryEntry, TimelineEntry } from '@/types/tickets'
import { TimelineComment } from './timeline-comment'
import { TimelineEvent } from './timeline-event'

interface TimelineProps {
  comments: TicketComment[]
  history: TicketHistoryEntry[]
}

function buildTimeline(
  comments: TicketComment[],
  history: TicketHistoryEntry[]
): TimelineEntry[] {
  const commentEntries: TimelineEntry[] = comments.map((c) => ({
    type: 'comment' as const,
    ...c,
  }))

  const eventEntries: TimelineEntry[] = history.map((h) => ({
    type: 'event' as const,
    ...h,
  }))

  return [...commentEntries, ...eventEntries].sort(
    (a, b) =>
      new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
  )
}

export function Timeline({ comments, history }: TimelineProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  const entries = useMemo(
    () => buildTimeline(comments, history),
    [comments, history]
  )

  // Auto-scroll to bottom on mount and when entries change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [entries.length])

  if (entries.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-sm text-muted-foreground">
        Nenhuma interacao ainda
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => {
        if (entry.type === 'comment') {
          return <TimelineComment key={`c-${entry.id}`} comment={entry} />
        }
        return <TimelineEvent key={`e-${entry.id}`} event={entry} />
      })}
      <div ref={bottomRef} />
    </div>
  )
}
