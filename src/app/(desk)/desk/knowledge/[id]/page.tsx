import { Suspense } from 'react'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Edit, Clock, User, Tag, Eye } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

import { getArticle } from '@/lib/actions/knowledge'
import { ArticlePreview } from '@/components/knowledge/article-preview'
import { ArticleStatusBadge } from '@/components/knowledge/article-status-badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { createClient } from '@/lib/supabase/server'

interface ArticlePageProps {
  params: {
    id: string
  }
}

async function ArticleDetail({ id }: { id: string }) {
  const article = await getArticle(id)

  if (!article) {
    notFound()
  }

  // Check if published or if the user is an agent/admin
  if (article.status !== 'published') {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (!user) {
      redirect('/login')
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('user_id', user.id)
      .single()

    if (profile?.role === 'solicitante') {
      return (
        <div className="flex flex-col items-center justify-center h-[50vh] space-y-4 text-center px-4">
          <div className="bg-muted p-4 rounded-full">
            <Tag className="h-8 w-8 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-semibold">Artigo indisponível</h1>
          <p className="text-muted-foreground max-w-md">
            Este artigo ainda não foi publicado ou você não tem permissão para visualizá-lo.
          </p>
          <Button asChild variant="outline">
            <Link href="/desk/knowledge">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar para a Base de Conhecimento
            </Link>
          </Button>
        </div>
      )
    }
  }

  return (
    <div className="container py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Main Content */}
        <div className="flex-1 space-y-6">
          <div className="space-y-4">
            <Button asChild variant="ghost" size="sm" className="-ml-2 h-8 text-muted-foreground">
              <Link href="/desk/knowledge">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Link>
            </Button>
            
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-4xl font-bold font-sora tracking-tight leading-tight">
                {article.title}
              </h1>
              <Button asChild>
                <Link href={`/desk/knowledge/${id}/edit`}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </Link>
              </Button>
            </div>
          </div>

          <Separator />

          <ArticlePreview content={article.content} />
        </div>

        {/* Sidebar Info */}
        <div className="w-full md:w-72 space-y-6">
          <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
            <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">
              Informações do Artigo
            </h3>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <User className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs uppercase font-medium">Autor</span>
                  <span className="font-medium">{article.author_name || 'Desconhecido'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Tag className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs uppercase font-medium">Categoria</span>
                  <span className="font-medium">{article.category_name || '-'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs uppercase font-medium">Atualizado em</span>
                  <span className="font-medium">
                    {format(new Date(article.updated_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Eye className="h-4 w-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-muted-foreground text-xs uppercase font-medium">Visualizações</span>
                  <span className="font-medium">{article.view_count}</span>
                </div>
              </div>

              <div className="pt-2">
                <ArticleStatusBadge status={article.status} />
              </div>

              {article.source_ticket_id && (
                <div className="pt-4 border-t">
                  <Link 
                    href={`/desk/tickets?selected=${article.source_ticket_id}`}
                    className="text-xs text-primary hover:underline flex items-center gap-1"
                  >
                    Ver ticket de origem
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return (
    <Suspense fallback={
      <div className="container py-8 max-w-6xl animate-pulse space-y-8">
        <div className="h-8 w-24 bg-muted rounded" />
        <div className="h-12 w-3/4 bg-muted rounded" />
        <div className="h-[400px] w-full bg-muted rounded" />
      </div>
    }>
      <ArticleDetail id={params.id} />
    </Suspense>
  )
}
