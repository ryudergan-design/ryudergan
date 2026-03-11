import { Suspense } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getArticles } from "@/lib/actions/knowledge";
import { ArticlesListClient } from "@/components/knowledge/articles-list-client";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Base de Conhecimento | i9 Desk",
  description: "Gerencie os artigos da sua base de conhecimento.",
};

export default async function KnowledgePage() {
  const initialArticles = await getArticles({});

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-sora">
          Base de Conhecimento
        </h1>
        <div className="flex items-center space-x-2">
          <Button asChild>
            <Link href="/desk/knowledge/new">
              <Plus className="mr-2 h-4 w-4" />
              Novo Artigo
            </Link>
          </Button>
        </div>
      </div>

      <Suspense fallback={<KnowledgeListSkeleton />}>
        <ArticlesListClient initialArticles={initialArticles} />
      </Suspense>
    </div>
  );
}

function KnowledgeListSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 flex-1" />
        <Skeleton className="h-10 w-[180px]" />
      </div>
      <div className="rounded-md border">
        <div className="h-12 border-b bg-muted/50 px-4" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-16 border-b px-4" />
        ))}
      </div>
    </div>
  );
}
