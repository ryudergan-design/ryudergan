import { getSlaPolicy } from '@/lib/actions/admin-sla'
import { SlaPolicyForm } from '@/components/admin/sla-policy-form'
import { ChevronLeft } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { notFound } from 'next/navigation'

interface EditSlaPolicyPageProps {
  params: Promise<{ id: string }>
}

export default async function EditSlaPolicyPage({ params }: EditSlaPolicyPageProps) {
  const { id } = await params
  
  let policy
  try {
    policy = await getSlaPolicy(id)
  } catch (error) {
    console.error('[EditSlaPolicyPage] Error:', error)
    notFound()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/sla">
            <ChevronLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editar Política SLA</h1>
          <p className="text-muted-foreground">Atualize os alvos de tempo de resposta e resolução.</p>
        </div>
      </div>

      <div className="border rounded-lg p-6 bg-card">
        <SlaPolicyForm initialData={policy} />
      </div>
    </div>
  )
}
