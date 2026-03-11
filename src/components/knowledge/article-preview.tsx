"use client";

import { cn } from "@/lib/utils";

interface ArticlePreviewProps {
  content: string;
  className?: string;
}

export function ArticlePreview({ content, className }: ArticlePreviewProps) {
  return (
    <div 
      className={cn(
        "prose prose-slate max-w-none dark:prose-invert",
        "prose-headings:font-sora prose-headings:font-semibold",
        "prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl",
        "prose-p:text-base prose-p:leading-relaxed",
        "prose-a:text-primary prose-a:no-underline hover:prose-a:underline",
        "prose-img:rounded-md",
        "prose-code:rounded prose-code:bg-muted prose-code:px-1 prose-code:py-0.5",
        "prose-pre:bg-muted prose-pre:p-4 prose-pre:rounded-lg",
        className
      )}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
}
