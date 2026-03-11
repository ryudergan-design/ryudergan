import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Search, Book, ChevronRight, FileText } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export const metadata = {
  title: 'Base de Conhecimento | Portal do Solicitante',
}

export default async function KnowledgeBasePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  const tenantId = user ? await getTenantId(supabase, user.id) : null

  if (!tenantId) {
    return (
      <div className="container py-12 text-center">
        <p className="text-muted-foreground">Sessão expirada. Faça login novamente.</p>
      </div>
    )
  }

  // Handle Search
  let searchResults = null
  if (q) {
    const { data } = await supabase.rpc('search_knowledge_articles', {
      search_query: q,
      p_tenant_id: tenantId
    })
    searchResults = data
  }

  // Fetch categories with counts
  // We'll fetch all published articles and group them to get counts accurately
  const { data: articles } = await supabase
    .from('knowledge_articles')
    .select('category_id')
    .eq('tenant_id', tenantId)
    .eq('status', 'published')

  const counts: Record<string, number> = {}
  articles?.forEach(a => {
    if (a.category_id) {
      counts[a.category_id] = (counts[a.category_id] || 0) + 1
    }
  })

  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('name')

  const categoriesWithCounts = categories?.map(c => ({
    ...c,
    articleCount: counts[c.id] || 0
  })).filter(c => c.articleCount > 0)

  return (
    <div className="container max-w-5xl py-12 space-y-12">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold tracking-tight">Como podemos ajudar?</h1>
        <p className="text-xl text-muted-foreground">Busque em nossa base de conhecimento ou explore as categorias abaixo.</p>
        
        <form action="/portal/knowledge" method="GET" className="max-w-2xl mx-auto relative pt-4">
          <Search className="absolute left-3 top-[calc(1rem+12px)] h-5 w-5 text-muted-foreground" />
          <input
            name="q"
            defaultValue={q}
            placeholder="Busque por artigos..."
            className="w-full h-14 pl-10 pr-4 rounded-full border border-input bg-background text-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
          />
        </form>
      </div>

      {q ? (
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Link href="/portal/knowledge" className="hover:text-foreground underline underline-offset-4">
              Base de Conhecimento
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span>Resultados para "{q}"</span>
          </div>
          
          <h2 className="text-2xl font-semibold">Resultados da busca ({searchResults?.length || 0})</h2>
          
          {(!searchResults || searchResults.length === 0) ? (
            <div className="py-12 text-center border rounded-xl bg-muted/30">
              <p className="text-muted-foreground">Nenhum artigo encontrado para sua busca.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {searchResults.map((article: any) => (
                <Link key={article.id} href={`/portal/knowledge/${article.id}`}>
                  <Card className="hover:border-primary/50 transition-colors shadow-none">
                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-lg text-primary hover:underline">{article.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <div 
                        className="text-sm text-muted-foreground line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: article.snippet }}
                      />
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Categorias</h2>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categoriesWithCounts?.map((category) => (
              <Link key={category.id} href={`/portal/knowledge/category/${category.id}`}>
                <Card className="h-full hover:border-primary/50 hover:shadow-md transition-all group">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <div 
                      className="p-2 rounded-lg" 
                      style={{ backgroundColor: `${category.color}15` }}
                    >
                      <Book className="h-6 w-6" style={{ color: category.color }} />
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {category.articleCount} {category.articleCount === 1 ? 'artigo' : 'artigos'}
                    </Badge>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <CardTitle className="text-xl group-hover:text-primary transition-colors">
                      {category.name}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-2 flex items-center group-hover:translate-x-1 transition-transform">
                      Ver artigos <ChevronRight className="ml-1 h-3 w-3" />
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
            
            {(!categoriesWithCounts || categoriesWithCounts.length === 0) && (
              <div className="col-span-full py-12 text-center border border-dashed rounded-xl">
                <p className="text-muted-foreground">Ainda não há artigos publicados.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
