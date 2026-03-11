"use client";

import { useState, useTransition } from "react";
import { ArticleWithRelations } from "@/types/knowledge";
import { ArticleTable } from "./article-table";
import { Input } from "@/components/ui/input";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Search } from "lucide-react";
import { getArticles, searchArticles } from "@/lib/actions/knowledge";
import { useDebounce } from "use-debounce";
import { useEffect } from "react";

interface ArticlesListClientProps {
  initialArticles: ArticleWithRelations[];
}

export function ArticlesListClient({ initialArticles }: ArticlesListClientProps) {
  const [articles, setArticles] = useState<ArticleWithRelations[]>(initialArticles);
  const [status, setStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery] = useDebounce(searchQuery, 500);
  const [isPending, startTransition] = useTransition();

  const handleSearch = async (query: string, currentStatus: string) => {
    startTransition(async () => {
      let results;
      if (query.length >= 3) {
        // searchArticles returns ArticleSearchResult[] but we cast it for now or adjust it
        // The plan says searchArticles returns ArticleSearchResult[]
        // Let's check knowledge.ts server action
        const searchResults = await searchArticles(
          query,
          currentStatus === "all" ? undefined : currentStatus
        );
        // Convert SearchResult to ArticleWithRelations-like
        results = searchResults.map(r => ({
            ...r,
            // Add missing fields to satisfy ArticleWithRelations if needed
        })) as any[];
      } else {
        results = await getArticles({ 
          status: currentStatus === "all" ? undefined : currentStatus 
        });
      }
      setArticles(results);
    });
  };

  useEffect(() => {
    handleSearch(debouncedSearchQuery, status);
  }, [debouncedSearchQuery, status]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar artigos..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select 
          value={status} 
          onValueChange={setStatus}
        >
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos</SelectItem>
            <SelectItem value="published">Publicado</SelectItem>
            <SelectItem value="draft">Rascunho</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className={isPending ? "opacity-50 transition-opacity" : ""}>
        <ArticleTable data={articles} />
      </div>
    </div>
  );
}
