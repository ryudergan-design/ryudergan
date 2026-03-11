import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getCategories } from '@/lib/actions/portal/knowledge'
import { getTenantId } from '@/lib/get-tenant-id'
import { TicketForm } from '@/components/portal/ticket-form'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default async function NewTicketPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) {
    redirect('/login')
  }

  const categories = await getCategories()

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8">
        <Link 
          href="/portal/tickets" 
          className="inline-flex items-center text-sm font-medium text-[#03DDDD] hover:underline mb-2"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar para meus chamados
        </Link>
        <h1 className="text-3xl font-bold tracking-tight text-[#E8F4FF]">
          Novo Chamado
        </h1>
        <p className="text-[#E8F4FF]/50 mt-1">
          Descreva o seu problema ou solicitação e nossa equipe entrará em contato.
        </p>
      </div>

      <div className="bg-[#041F2E]/40 backdrop-blur-sm border border-white/5 rounded-xl p-8">
        <TicketForm categories={categories} tenantId={tenantId} />
      </div>
    </div>
  )
}
