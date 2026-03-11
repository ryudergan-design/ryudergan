'use client'

import { useEffect, useState, useRef } from 'react'
import { useDebouncedCallback } from 'use-debounce'
import { searchKbArticles } from '@/lib/actions/portal/knowledge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { FileText, Search, ExternalLink, Loader2, X } from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Button } from '@/components/ui/button'

interface KbArticle {
  id: string
  title: string
  content: string
  snippet: string
}

interface KbSuggestionsProps {
  query: string
  tenantId: string
  onDismiss?: () => void
}

export function KbSuggestions({ query, tenantId, onDismiss }: KbSuggestionsProps) {
  const [results, setResults] = useState<KbArticle[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const debouncedSearch = useDebouncedCallback(async (q: string) => {
    if (q.length < 3) {
      setResults([])
      setIsOpen(false)
      return
    }

    setIsLoading(true)
    setIsOpen(true)
    try {
      const { data } = await searchKbArticles(q)
      setResults(data as KbArticle[])
    } catch (error) {
      console.error('KB Search failed:', error)
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }, 300)

  useEffect(() => {
    debouncedSearch(query)
  }, [query, debouncedSearch])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        onDismiss?.()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onDismiss])

  if (!isOpen || query.length < 3) return null

  return (
    <div
      ref={containerRef}
      className="absolute z-50 w-full mt-1 bg-popover text-popover-foreground border rounded-md shadow-lg"
    >
      <div className="p-2 border-b flex items-center justify-between">
        <div className="flex items-center text-xs font-medium text-muted-foreground">
          <Search className="h-3 w-3 mr-1" />
          Sugestões da Base de Conhecimento
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5"
          onClick={() => {
            setIsOpen(false)
            onDismiss?.()
          }}
        >
          <X className="h-3 w-3" />
        </Button>
      </div>

      <ScrollArea className="max-h-[300px]">
        {isLoading ? (
          <div className="p-4 flex items-center justify-center text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Buscando artigos...
          </div>
        ) : results.length > 0 ? (
          <div className="p-1">
            {results.map((article) => (
              <Dialog key={article.id}>
                <DialogTrigger asChild>
                  <button
                    className="w-full text-left p-2 hover:bg-accent hover:text-accent-foreground rounded-sm transition-colors group"
                    type="button"
                  >
                    <div className="flex items-start gap-3">
                      <FileText className="h-4 w-4 mt-1 text-muted-foreground group-hover:text-accent-foreground" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium leading-none mb-1 flex items-center justify-between">
                          {article.title}
                          <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div
                          className="text-xs text-muted-foreground line-clamp-2"
                          dangerouslySetInnerHTML={{ __html: article.snippet || '' }}
                        />
                      </div>
                    </div>
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh]">
                  <DialogHeader>
                    <DialogTitle>{article.title}</DialogTitle>
                  </DialogHeader>
                  <ScrollArea className="mt-4 max-h-[50vh]">
                    <div className="text-sm prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                      {article.content}
                    </div>
                  </ScrollArea>
                  <div className="flex justify-end mt-4">
                    <p className="text-xs text-muted-foreground">
                      Isso resolveu seu problema? Se sim, você pode cancelar a criação do chamado.
                    </p>
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        ) : (
          <div className="p-4 text-sm text-muted-foreground text-center">
            Nenhum artigo encontrado para esta dúvida.
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
