import Link from "next/link"
import { Plus, Ticket as TicketIcon } from "lucide-react"
import { redirect } from "next/navigation"

import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { TicketCard } from "@/components/portal/ticket-card"
import { Card } from "@/components/ui/card"

interface TicketsPageProps {
  searchParams: Promise<{
    status?: string
    priority?: string
    category?: string
  }>
}

export default async function TicketsPage({ searchParams }: TicketsPageProps) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Build tickets query with server-side filtering and requester_id
  let query = supabase
    .from("tickets")
    .select("id, title, status, created_at, category:categories(name, color)")
    .eq("requester_id", user.id)
    .order("created_at", { ascending: false })

  if (params.status && params.status !== "all") {
    query = query.eq("status", params.status)
  }
  if (params.priority) {
    query = query.eq("priority", params.priority)
  }
  if (params.category) {
    query = query.eq("category_id", params.category)
  }

  const { data: tickets } = await query

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#E8F4FF]">
            Meus Chamados
          </h1>
          <p className="text-[#E8F4FF]/50 text-sm">
            Visualize e acompanhe o progresso de todos os seus chamados.
          </p>
        </div>
        <Button asChild className="bg-[#03DDDD] text-[#020F1A] hover:bg-[#03DDDD]/90">
          <Link href="/portal/tickets/new">
            <Plus className="h-4 w-4 mr-1" />
            Novo Chamado
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {tickets && tickets.length > 0 ? (
          tickets.map((ticket: any) => (
            <TicketCard 
              key={ticket.id} 
              id={ticket.id}
              title={ticket.title}
              status={ticket.status}
              created_at={ticket.created_at}
              category={ticket.category}
            />
          ))
        ) : (
          <Card className="bg-[#041F2E]/40 border-dashed border-white/10 p-12 text-center">
            <TicketIcon className="h-10 w-10 text-[#E8F4FF]/20 mx-auto mb-4" />
            <h3 className="text-[#E8F4FF] font-medium mb-1">Nenhum chamado encontrado</h3>
            <p className="text-[#E8F4FF]/50 text-sm mb-6">
              Voce ainda nao possui chamados criados ou aplicou filtros que nao retornaram resultados.
            </p>
            <Button asChild variant="outline" className="border-[#03DDDD] text-[#03DDDD] hover:bg-[#03DDDD]/10">
              <Link href="/portal/tickets/new">Criar meu primeiro chamado</Link>
            </Button>
          </Card>
        )}
      </div>
    </div>
  )
}
