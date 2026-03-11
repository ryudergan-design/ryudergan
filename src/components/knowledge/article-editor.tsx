"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Heading from "@tiptap/extension-heading";
import Image from "@tiptap/extension-image";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { useDebouncedCallback } from "use-debounce";
import { ArticleWithRelations } from "@/types/knowledge";
import { updateArticle } from "@/lib/actions/knowledge";
import { InlineTitle } from "./inline-title";
import { ArticleToolbar } from "./article-toolbar";
import { toast } from "sonner";
import { useEffect } from "react";

interface ArticleEditorProps {
  article: ArticleWithRelations;
  onSaveStatus: (status: "saved" | "saving" | "unsaved") => void;
}

export function ArticleEditor({ article, onSaveStatus }: ArticleEditorProps) {
  const debouncedSave = useDebouncedCallback(async (data: { title?: string; content?: string }) => {
    onSaveStatus("saving");
    try {
      await updateArticle({
        id: article.id,
        ...data,
      });
      onSaveStatus("saved");
    } catch (error) {
      console.error("Auto-save failed:", error);
      toast.error("Falha ao salvar automaticamente");
      onSaveStatus("unsaved");
    }
  }, 1500);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
      }),
      Heading.configure({
        levels: [1, 2, 3],
      }),
      Underline,
      Link.configure({
        openOnClick: false,
      }),
      Image,
      Placeholder.configure({
        placeholder: "Comece a escrever seu artigo...",
      }),
    ],
    content: article.content,
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onSaveStatus("unsaved");
      debouncedSave({ content: editor.getHTML() });
    },
    editorProps: {
      attributes: {
        class: "prose prose-sm sm:prose-base dark:prose-invert max-w-none focus:outline-none min-h-[500px] pb-32",
      },
    },
  });

  const handleTitleChange = (newTitle: string) => {
    onSaveStatus("unsaved");
    debouncedSave({ title: newTitle });
  };

  return (
    <div className="max-w-4xl mx-auto w-full px-4 sm:px-8 py-10">
      <InlineTitle value={article.title} onChange={handleTitleChange} />
      <ArticleToolbar editor={editor} />
      <div className="mt-4">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
