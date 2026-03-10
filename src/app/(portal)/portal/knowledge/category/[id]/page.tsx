import Link from "next/link"
import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { ChevronRight, Eye, Calendar, FileText } from "lucide-react"
import { getTenantId } from "@/lib/get-tenant-id"

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: category } = await supabase
    .from("categories")
    .select("name")
    .eq("id", id)
    .single()

  return {
    title: category ? `${category.name} | Base de Conhecimento` : "Categoria",
  }
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

function getSnippet(content: string, maxLength = 120) {
  const plain = content.replace(/[#*`\[\]()>_~\-|]/g, "").trim()
  if (plain.length <= maxLength) return plain
  return plain.slice(0, maxLength).trimEnd() + "..."
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  // Get current user's tenant
  const {
    data: { user },
  } = await supabase.auth.getUser()
  const tenantId = user ? await getTenantId(supabase, user.id) ?? undefined : undefined

  if (!tenantId) {
    return (
      <div className="mx-auto max-w-4xl p-6 text-center text-muted-foreground">
        Sessao expirada. Faca login novamente.
      </div>
    )
  }

  // Fetch category
  const { data: category } = await supabase
    .from("categories")
    .select("id, name, color")
    .eq("id", id)
    .eq("tenant_id", tenantId)
    .single()

  if (!category) {
    notFound()
  }

  // Fetch published articles in this category
  const { data: articles } = await supabase
    .from("knowledge_articles")
    .select("id, title, content, view_count, created_at")
    .eq("category_id", id)
    .eq("tenant_id", tenantId)
    .eq("status", "published")
    .order("view_count", { ascending: false })

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        <Link
          href="/portal/knowledge"
          className="hover:text-foreground transition-colors"
        >
          Base de Conhecimento
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground">{category.name}</span>
      </nav>

      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          {category.name}
        </h1>
      </div>

      {/* Article list */}
      {!articles || articles.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
          <FileText className="h-10 w-10 text-muted-foreground/50" />
          <p className="text-muted-foreground">
            Nenhum artigo nesta categoria ainda.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {articles.map((article) => (
            <Link
              key={article.id}
              href={`/portal/knowledge/${article.id}`}
              className="group flex items-start gap-3 rounded-lg border border-border bg-card p-4 transition-colors hover:border-teal-border hover:bg-teal-ghost"
            >
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-teal transition-colors" />
              <div className="min-w-0 flex-1">
                <h3 className="font-medium text-foreground group-hover:text-teal transition-colors">
                  {article.title}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                  {getSnippet(article.content)}
                </p>
                <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {formatDate(article.created_at)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {article.view_count}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
