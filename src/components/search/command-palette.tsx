"use client"

import { useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { useDebouncedCallback } from "use-debounce"
import {
  Ticket,
  FileText,
  Plus,
  ListTodo,
  Clock,
  Loader2,
} from "lucide-react"
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandSeparator,
} from "@/components/ui/command"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { SearchResultItem } from "./search-result-item"
import { useRecentItems } from "@/hooks/use-recent-items"
import { groupSearchResults, type RpcSearchRow } from "@/lib/queries/search"
import { createClient } from "@/lib/supabase/client"
import type { SearchItem, GlobalSearchResult } from "@/types/search"

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const QUICK_ACTIONS = [
  { label: "Novo Ticket", url: "/portal/tickets/new", icon: "plus" },
  { label: "Meus Tickets", url: "/desk/tickets?view=my-tickets", icon: "list-todo" },
] as const

const ACTION_ICONS: Record<string, typeof Plus> = {
  plus: Plus,
  "list-todo": ListTodo,
}

const RECENT_TYPE_ICONS = {
  ticket: Ticket,
  article: FileText,
} as const

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter()
  const { items: recentItems, addRecent } = useRecentItems()
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<(GlobalSearchResult & { _snippets: Record<string, string> }) | null>(null)
  const [loading, setLoading] = useState(false)

  const doSearch = useDebouncedCallback(async (term: string) => {
    if (term.length < 2) {
      setResults(null)
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase.rpc("global_search_with_snippets", {
        search_query: term,
        result_limit: 5,
      })

      if (error) {
        console.error("Search error:", error)
        setResults({ tickets: [], users: [], articles: [], _snippets: {} })
        return
      }

      setResults(groupSearchResults((data ?? []) as RpcSearchRow[]))
    } catch (err) {
      console.error("Search error:", err)
      setResults({ tickets: [], users: [], articles: [], _snippets: {} })
    } finally {
      setLoading(false)
    }
  }, 300)

  const handleQueryChange = useCallback(
    (value: string) => {
      setQuery(value)
      if (value.length < 2) {
        setResults(null)
        setLoading(false)
      } else {
        setLoading(true)
        doSearch(value)
      }
    },
    [doSearch]
  )

  const handleSelect = useCallback(
    (item: SearchItem) => {
      if (item.type === "ticket") {
        addRecent({
          id: item.id,
          type: "ticket",
          title: item.title,
          url: `/desk/tickets?selected=${item.id}`,
        })
        router.push(`/desk/tickets?selected=${item.id}`)
      } else if (item.type === "article") {
        addRecent({
          id: item.id,
          type: "article",
          title: item.title,
          url: `/desk/knowledge/${item.id}`,
        })
        router.push(`/desk/knowledge/${item.id}`)
      }
      onOpenChange(false)
      setQuery("")
      setResults(null)
    },
    [router, addRecent, onOpenChange]
  )

  const handleQuickAction = useCallback(
    (url: string) => {
      router.push(url)
      onOpenChange(false)
      setQuery("")
      setResults(null)
    },
    [router, onOpenChange]
  )

  const handleRecentSelect = useCallback(
    (item: (typeof recentItems)[number]) => {
      router.push(item.url)
      onOpenChange(false)
      setQuery("")
      setResults(null)
    },
    [router, onOpenChange]
  )

  const hasQuery = query.length >= 2
  const hasResults = results !== null
  const totalResults =
    (results?.tickets.length ?? 0) +
    (results?.users.length ?? 0) +
    (results?.articles.length ?? 0)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 max-w-lg">
        <Command shouldFilter={false} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group]:not([hidden])_~[cmdk-group]]:pt-0 [&_[cmdk-group]]:px-2 [&_[cmdk-input-wrapper]_svg]:h-5 [&_[cmdk-input-wrapper]_svg]:w-5 [&_[cmdk-input]]:h-12 [&_[cmdk-item]]:px-2 [&_[cmdk-item]]:py-3 [&_[cmdk-item]_svg]:h-5 [&_[cmdk-item]_svg]:w-5">
          <CommandInput
            placeholder="Buscar tickets, artigos..."
            value={query}
            onValueChange={handleQueryChange}
          />
          <CommandList>
            {/* Loading state */}
            {loading && (
              <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Buscando...
              </div>
            )}

            {/* Empty state: no query -- show recents + quick actions */}
            {!hasQuery && !loading && (
              <>
                <CommandGroup heading="Recentes">
                  {recentItems.length === 0 ? (
                    <p className="px-2 py-3 text-sm text-muted-foreground">
                      Nenhum item recente
                    </p>
                  ) : (
                    recentItems.map((item) => {
                      const Icon =
                        RECENT_TYPE_ICONS[
                          item.type as keyof typeof RECENT_TYPE_ICONS
                        ] ?? Clock
                      return (
                        <CommandItem
                          key={item.id}
                          value={`recent-${item.id}`}
                          onSelect={() => handleRecentSelect(item)}
                        >
                          <Icon className="mr-2 h-4 w-4 text-muted-foreground" />
                          <span className="truncate">{item.title}</span>
                        </CommandItem>
                      )
                    })
                  )}
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Acoes">
                  {QUICK_ACTIONS.map((action) => {
                    const Icon = ACTION_ICONS[action.icon] ?? Plus
                    return (
                      <CommandItem
                        key={action.url}
                        value={`action-${action.label}`}
                        onSelect={() => handleQuickAction(action.url)}
                      >
                        <Icon className="mr-2 h-4 w-4 text-muted-foreground" />
                        <span>{action.label}</span>
                      </CommandItem>
                    )
                  })}
                </CommandGroup>
              </>
            )}

            {/* Search results */}
            {hasQuery && hasResults && !loading && (
              <>
                {results.tickets.length > 0 && (
                  <CommandGroup heading="Tickets">
                    {results.tickets.map((item) => (
                      <SearchResultItem
                        key={item.id}
                        item={{
                          ...item,
                          snippet: results._snippets[item.id],
                        }}
                        onSelect={handleSelect}
                      />
                    ))}
                  </CommandGroup>
                )}
                {results.tickets.length > 0 && results.articles.length > 0 && (
                  <CommandSeparator />
                )}
                {results.articles.length > 0 && (
                  <CommandGroup heading="Artigos">
                    {results.articles.map((item) => (
                      <SearchResultItem
                        key={item.id}
                        item={{
                          ...item,
                          snippet: results._snippets[item.id],
                        }}
                        onSelect={handleSelect}
                      />
                    ))}
                  </CommandGroup>
                )}
                {totalResults === 0 && (
                  <CommandEmpty>Nenhum resultado encontrado</CommandEmpty>
                )}
              </>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  )
}
