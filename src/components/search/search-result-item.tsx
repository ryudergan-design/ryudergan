"use client"

import { Ticket, FileText, User } from "lucide-react"
import { CommandItem } from "@/components/ui/command"
import { Badge } from "@/components/ui/badge"
import type { SearchItem } from "@/types/search"

const TYPE_ICONS = {
  ticket: Ticket,
  article: FileText,
  user: User,
} as const

/** Sanitize HTML: strip all tags except <mark> */
function sanitizeSnippet(html: string): string {
  return html.replace(/<(?!\/?mark\b)[^>]*>/gi, "")
}

interface SearchResultItemProps {
  item: SearchItem & { snippet?: string }
  onSelect: (item: SearchItem) => void
}

export function SearchResultItem({ item, onSelect }: SearchResultItemProps) {
  const Icon = TYPE_ICONS[item.type] ?? FileText

  return (
    <CommandItem
      value={`${item.type}-${item.id}`}
      onSelect={() => onSelect(item)}
      className="flex items-start gap-3 py-2"
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-sm truncate">{item.title}</span>
          {item.type === "ticket" && item.metadata?.status && (
            <Badge variant="outline" className="text-xs shrink-0">
              {item.metadata.status}
            </Badge>
          )}
          {item.type === "article" && item.metadata?.category && (
            <Badge variant="secondary" className="text-xs shrink-0">
              {item.metadata.category}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground truncate">{item.subtitle}</p>
        {item.snippet && (
          <p
            className="text-xs text-muted-foreground/80 mt-0.5 line-clamp-2 [&_mark]:bg-yellow-200 [&_mark]:text-foreground [&_mark]:rounded-sm [&_mark]:px-0.5"
            dangerouslySetInnerHTML={{ __html: sanitizeSnippet(item.snippet) }}
          />
        )}
      </div>
    </CommandItem>
  )
}
