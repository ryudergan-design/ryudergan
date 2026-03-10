/**
 * TypeScript types for the knowledge base domain.
 *
 * Covers articles, CRUD inputs, and search results.
 * Used across the agent desk (Phase 8) and requester portal.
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
}

// ---------------------------------------------------------------------------
// Input types for server actions
// ---------------------------------------------------------------------------

export interface CreateArticleInput {
  title: string
  content: string
  category_id?: string
}

export interface UpdateArticleInput {
  title?: string
  content?: string
  category_id?: string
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
  created_at: string
  rank: number
  snippet: string
}
