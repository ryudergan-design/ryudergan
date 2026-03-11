/**
 * TypeScript types for the knowledge base domain.
 *
 * Covers articles, CRUD inputs, and search results.
 * Used across the agent desk and requester portal.
 */

// ---------------------------------------------------------------------------
// Core entity
// ---------------------------------------------------------------------------

export interface KnowledgeArticle {
  id: string
  tenant_id: string
  title: string
  content: string
  category_id: string | null
  status: "draft" | "published"
  view_count: number
  author_id: string
  created_at: string
  updated_at: string
  source_ticket_id: string | null
}

export interface ArticleWithRelations extends KnowledgeArticle {
  category_name?: string
  author_name?: string
  category?: {
    id: string
    name: string
    color: string
  } | null
  author?: {
    full_name: string
    avatar_url: string | null
  } | null
}

// ---------------------------------------------------------------------------
// Input types for server actions
// ---------------------------------------------------------------------------

export interface CreateArticleInput {
  title: string
  content: string
  category_id?: string
  source_ticket_id?: string
}

export interface UpdateArticleInput {
  id: string
  title?: string
  content?: string
  category_id?: string | null
  status?: "draft" | "published"
}

// ---------------------------------------------------------------------------
// Search result type (returned by search RPC)
// ---------------------------------------------------------------------------

export interface ArticleSearchResult {
  id: string
  title: string
  content: string
  category_id: string | null
  view_count: number
  status: string
  author_id: string
  created_at: string
  updated_at: string
  rank: number
  snippet: string
}
