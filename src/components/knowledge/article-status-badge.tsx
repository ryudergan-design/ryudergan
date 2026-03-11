"use client";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ArticleStatusBadgeProps {
  status: "draft" | "published";
  className?: string;
}

export function ArticleStatusBadge({ status, className }: ArticleStatusBadgeProps) {
  if (status === "published") {
    return (
      <Badge 
        className={cn("bg-green-600 hover:bg-green-700 text-white border-transparent", className)}
      >
        Publicado
      </Badge>
    );
  }

  return (
    <Badge 
      variant="secondary"
      className={cn("bg-gray-400 text-white border-transparent hover:bg-gray-500", className)}
    >
      Rascunho
    </Badge>
  );
}
