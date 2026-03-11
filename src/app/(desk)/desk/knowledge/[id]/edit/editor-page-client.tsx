"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, Loader2, CheckCircle2 } from "lucide-react";
import { ArticleWithRelations } from "@/types/knowledge";
import { ArticleEditor } from "@/components/knowledge/article-editor";
import { ArticleSidebar } from "@/components/knowledge/article-sidebar";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface EditorPageClientProps {
  article: ArticleWithRelations;
  categories: Array<{ id: string; name: string }>;
}

export function EditorPageClient({ article, categories }: EditorPageClientProps) {
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "unsaved">("saved");
  const router = useRouter();

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {/* Header bar */}
      <header className="h-14 border-b flex items-center justify-between px-4 shrink-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-20">
        <div className="flex items-center gap-4">
          <Button asChild variant="ghost" size="sm" className="h-8">
            <Link href="/desk/knowledge">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Sair
            </Link>
          </Button>
          
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground min-w-[100px]">
            {saveStatus === "saving" && (
              <>
                <Loader2 className="h-3 w-3 animate-spin" />
                <span>Salvando...</span>
              </>
            )}
            {saveStatus === "saved" && (
              <>
                <CheckCircle2 className="h-3 w-3 text-green-500" />
                <span>Salvo</span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="h-8">
            <Link href={`/desk/knowledge/${article.id}`} target="_blank">
              <ExternalLink className="mr-2 h-4 w-4" />
              Visualizar
            </Link>
          </Button>
        </div>
      </header>

      {/* Editor layout */}
      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto">
          <ArticleEditor 
            article={article} 
            onSaveStatus={setSaveStatus} 
          />
        </main>
        
        <aside className="shrink-0 h-full">
          <ArticleSidebar 
            article={article} 
            categories={categories} 
            onUpdate={() => router.refresh()} 
          />
        </aside>
      </div>
    </div>
  );
}
