import { notFound } from "next/navigation";
import { getArticle } from "@/lib/actions/knowledge";
import { createClient } from "@/lib/supabase/server";
import { EditorPageClient } from "./editor-page-client";

interface EditArticlePageProps {
  params: {
    id: string;
  };
}

export default async function EditArticlePage({ params }: EditArticlePageProps) {
  const supabase = await createClient();
  const article = await getArticle(params.id);

  if (!article) {
    notFound();
  }

  // Fetch categories
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .order("name");

  return (
    <EditorPageClient 
      article={article} 
      categories={categories || []} 
    />
  );
}
