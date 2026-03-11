import { Suspense } from 'react'
import { listTemplates } from '@/lib/actions/admin-templates'
import { TemplatesClient } from '@/components/admin/templates-client'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata = {
  title: 'Templates de Resposta | Admin',
  description: 'Gerencie templates de resposta rÃ¡pida para tickets.',
}

export default async function TemplatesPage() {
  const templates = await listTemplates()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Templates de Resposta</h1>
        <p className="text-muted-foreground">
          Crie e gerencie respostas rÃ¡pidas para agilizar o atendimento.
        </p>
      </div>

      <TemplatesClient initialTemplates={templates} />
    </div>
  )
}

function TemplatesSkeleton() {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Skeleton className="h-10 w-32" />
        <Skeleton className="h-10 w-24" />
      </div>
      <div className="border rounded-md">
        <div className="h-12 border-b bg-muted/50" />
        <div className="p-4 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    </div>
  )
}
