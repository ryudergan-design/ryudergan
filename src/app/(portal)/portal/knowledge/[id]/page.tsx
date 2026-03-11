import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { ArrowLeft, Calendar, Eye, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'

interface ArticlePageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: article } = await supabase
    .from('knowledge_articles')
    .select('title')
    .eq('id', id)
    .single()

  return {
    title: article ? `${article.title} | Base de Conhecimento` : 'Artigo',
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  const tenantId = user ? await getTenantId(supabase, user.id) : null

  if (!tenantId) {
    redirect('/login')
  }

  // Fetch article with joins
  const { data: article, error } = await supabase
    .from('knowledge_articles')
    .select(`
      *,
      category:categories(id, name, color),
      author:user_profiles!author_id(full_name)
    `)
    .eq('id', id)
    .eq('tenant_id', tenantId)
    .eq('status', 'published')
    .single()

  if (error || !article) {
    notFound()
  }

  // Increment view count (fire and forget)
  supabase.rpc('increment_article_views', { article_id: id }).then(({ error }) => {
    if (error) console.error('Error incrementing views:', error)
  })

  return (
    <div className="container max-w-4xl py-12 space-y-8">
      <Button variant="ghost" size="sm" asChild className="-ml-2 text-muted-foreground">
        <Link href="/portal/knowledge">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para base de conhecimento
        </Link>
      </Button>

      <div className="space-y-4">
        {article.category && (
          <Link href={`/portal/knowledge/category/${article.category.id}`}>
            <Badge 
              variant="secondary" 
              className="hover:bg-secondary/80 transition-colors"
              style={{ 
                backgroundColor: `${article.category.color}15`, 
                color: article.category.color,
                borderColor: `${article.category.color}40`
              }}
            >
              {article.category.name}
            </Badge>
          </Link>
        )}
        
        <h1 className="text-4xl font-bold tracking-tight">{article.title}</h1>
        
        <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            {article.author?.full_name || 'Autor'}
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            {format(new Date(article.created_at), "d 'de' MMMM, yyyy", { locale: ptBR })}
          </div>
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            {article.view_count} visualizações
          </div>
        </div>
      </div>

      <Separator />

      <article className="prose prose-slate max-w-none dark:prose-invert prose-headings:font-semibold prose-a:text-primary">
        <div 
          className="whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: article.content }} 
        />
      </article>
      
      <Separator />
      
      <div className="bg-muted/30 rounded-xl p-8 text-center space-y-4">
        <h3 className="text-lg font-semibold">Este artigo foi útil?</h3>
        <div className="flex justify-center gap-4">
          <Button variant="outline">Sim, obrigado!</Button>
          <Button variant="outline">Não muito...</Button>
        </div>
        <p className="text-sm text-muted-foreground pt-2">
          Ainda precisa de ajuda? <Link href="/portal/tickets/new" className="text-primary hover:underline">Abra um novo chamado</Link>
        </p>
      </div>
    </div>
  )
}
