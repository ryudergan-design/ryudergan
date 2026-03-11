import { redirect } from "next/navigation";
import { createArticle } from "@/lib/actions/knowledge";

export default async function NewArticlePage() {
  // Create a blank draft article
  const article = await createArticle({
    title: "",
    content: "",
  });

  // Handle safety action response structure
  if (article && "id" in article) {
    redirect(`/desk/knowledge/${article.id}/edit`);
  } else if (article && "data" in (article as any)) {
    redirect(`/desk/knowledge/${(article as any).data.id}/edit`);
  }

  // Fallback if something goes wrong
  redirect("/desk/knowledge");
}
