/**
 * TypeScript types for the global search feature.
 *
 * Used by the command palette (Phase 10) and full search page.
 */

export interface SearchItem {
  id: string;
  type: "ticket" | "user" | "article";
  title: string;
  subtitle: string;
  metadata: Record<string, string>;
  rank: number;
}

export interface GlobalSearchResult {
  tickets: SearchItem[];
  users: SearchItem[];
  articles: SearchItem[];
}

export interface RecentItem {
  id: string;
  type: "ticket" | "user" | "article";
  title: string;
  url: string;
  accessedAt: number;
}

export interface QuickAction {
  label: string;
  url: string;
  icon: string; // lucide icon name
}
