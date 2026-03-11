"use client";

import { ArticleWithRelations } from "@/types/knowledge";
import { updateArticle, togglePublish } from "@/lib/actions/knowledge";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { ArticleStatusBadge } from "./article-status-badge";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { User, Tag, Eye, Clock, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";

interface ArticleSidebarProps {
  article: ArticleWithRelations;
  categories: Array<{ id: string; name: string }>;
  onUpdate: () => void;
}

export function ArticleSidebar({ article, categories, onUpdate }: ArticleSidebarProps) {
  const [isPending, startTransition] = useTransition();

  const handleStatusToggle = async (checked: boolean) => {
    const newStatus = checked ? "published" : "draft";
    
    if (newStatus === "published" && !article.category_id) {
      toast.error("Selecione uma categoria antes de publicar");
      return;
    }

    startTransition(async () => {
      try {
        await togglePublish({ id: article.id, status: newStatus });
        toast.success(newStatus === "published" ? "Artigo publicado" : "Artigo revertido para rascunho");
        onUpdate();
      } catch (error) {
        toast.error("Erro ao alterar status");
      }
    });
  };

  const handleCategoryChange = async (categoryId: string) => {
    startTransition(async () => {
      try {
        await updateArticle({ id: article.id, category_id: categoryId });
        onUpdate();
      } catch (error) {
        toast.error("Erro ao atualizar categoria");
      }
    });
  };

  return (
    <div className="w-72 border-l bg-muted/10 h-full p-6 space-y-8 overflow-y-auto">
      <div className="space-y-4">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          Publicação
        </h3>
        <div className="flex items-center justify-between p-3 rounded-lg bg-background border shadow-sm">
          <div className="space-y-0.5">
            <Label htmlFor="publish-toggle" className="text-sm font-medium">Publicado</Label>
            <div className="pt-1">
              <ArticleStatusBadge status={article.status} />
            </div>
          </div>
          <Switch
            id="publish-toggle"
            checked={article.status === "published"}
            onCheckedChange={handleStatusToggle}
            disabled={isPending}
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          Propriedades
        </h3>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs text-muted-foreground uppercase font-medium">Categoria</Label>
            <Select 
              value={article.category_id || "none"} 
              onValueChange={(val) => handleCategoryChange(val === "none" ? "" : val)}
              disabled={isPending}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Nenhuma</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!article.category_id && (
              <p className="text-[10px] text-destructive font-medium italic">Obrigatória para publicar</p>
            )}
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3 text-sm">
              <User className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-muted-foreground text-[10px] uppercase font-medium">Autor</span>
                <span className="font-medium text-xs">{article.author_name || "Desconhecido"}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-muted-foreground text-[10px] uppercase font-medium">Visualizações</span>
                <span className="font-medium text-xs">{article.view_count}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-muted-foreground text-[10px] uppercase font-medium">Criado em</span>
                <span className="font-medium text-xs">
                  {format(new Date(article.created_at), "dd/MM/yyyy", { locale: ptBR })}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <div className="flex flex-col">
                <span className="text-muted-foreground text-[10px] uppercase font-medium">Última atualização</span>
                <span className="font-medium text-xs">
                  {format(new Date(article.updated_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {article.source_ticket_id && (
        <div className="space-y-4 pt-4 border-t">
          <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
            Origem
          </h3>
          <Link 
            href={`/desk/tickets?selected=${article.source_ticket_id}`}
            className="flex items-center gap-2 text-xs text-primary hover:underline font-medium p-2 rounded bg-primary/5 border border-primary/10"
          >
            <LinkIcon className="h-3 w-3" />
            Ver ticket de origem
          </Link>
        </div>
      )}
    </div>
  );
}
