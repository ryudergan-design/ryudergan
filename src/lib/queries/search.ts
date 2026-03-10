import type { SearchItem, GlobalSearchResult } from "@/types/search"

/** Raw row returned by the global_search_with_snippets RPC */
export interface RpcSearchRow {
  id: string
  type: "ticket" | "user" | "article"
  title: string
  subtitle: string
  snippet: string | null
  metadata: Record<string, string>
  rank: number
}

/**
 * Groups flat RPC results into categorized GlobalSearchResult.
 * Exported for testability.
 */
export function groupSearchResults(rows: RpcSearchRow[]): GlobalSearchResult & { _snippets: Record<string, string> } {
  const result: GlobalSearchResult = { tickets: [], users: [], articles: [] }
  const snippets: Record<string, string> = {}

  for (const row of rows) {
    const item: SearchItem = {
      id: row.id,
      type: row.type,
      title: row.title,
      subtitle: row.subtitle,
      metadata: row.metadata ?? {},
      rank: row.rank,
    }
    if (row.snippet) {
      snippets[row.id] = row.snippet
    }
    if (row.type === "ticket") result.tickets.push(item)
    else if (row.type === "user") result.users.push(item)
    else if (row.type === "article") result.articles.push(item)
  }

  return { ...result, _snippets: snippets }
}
