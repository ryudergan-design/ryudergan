import Link from "next/link"
import { Ticket, BookOpen, CheckCircle2, Clock } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TicketCard } from "@/components/portal/ticket-card"
import { redirect } from "next/navigation"

export default async function PortalPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Fetch ticket counts for current user
  const [{ count: openCount }, { count: resolvedCount }] = await Promise.all([
    supabase
      .from("tickets")
      .select("id", { count: "exact", head: true })
      .eq("requester_id", user.id)
      .in("status", ["open", "in_progress", "awaiting_client"]),
    supabase
      .from("tickets")
      .select("id", { count: "exact", head: true })
      .eq("requester_id", user.id)
      .in("status", ["resolved", "closed"]),
  ])

  // Fetch 5 most recent tickets
  const { data: recentTickets } = await supabase
    .from("tickets")
    .select("id, title, status, created_at, category:categories(name, color)")
    .eq("requester_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#E8F4FF]">
          Portal do Solicitante
        </h1>
        <p className="text-[#E8F4FF]/50">
          Acompanhe seus chamados e encontre respostas na base de conhecimento.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* Open tickets count */}
        <Card className="bg-[#041F2E]/40 backdrop-blur-sm border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-[#E8F4FF]/70">
              Chamados Abertos
            </CardTitle>
            <Clock className="h-4 w-4 text-[#03DDDD]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#E8F4FF]">{openCount || 0}</div>
          </CardContent>
        </Card>

        {/* Resolved tickets count */}
        <Card className="bg-[#041F2E]/40 backdrop-blur-sm border-white/5">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-sm font-medium text-[#E8F4FF]/70">
              Resolvidos
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-[#03DDDD]" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-[#E8F4FF]">{resolvedCount || 0}</div>
          </CardContent>
        </Card>

        {/* Knowledge Base Link */}
        <Link href="/portal/knowledge">
          <Card className="bg-[#041F2E]/40 backdrop-blur-sm border-white/5 hover:border-[#03DDDD]/20 transition-colors h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-[#E8F4FF]/70">
                Base de Conhecimento
              </CardTitle>
              <BookOpen className="h-4 w-4 text-[#03DDDD]" />
            </CardHeader>
            <CardContent>
              <div className="text-xs text-[#E8F4FF]/40">
                Acesse guias e perguntas frequentes
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#E8F4FF]">Tickets Recentes</h2>
          <Link 
            href="/portal/tickets" 
            className="text-sm font-medium text-[#03DDDD] hover:underline"
          >
            Ver todos
          </Link>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          {recentTickets && recentTickets.length > 0 ? (
            recentTickets.map((ticket: any) => (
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
            <Card className="bg-[#041F2E]/40 border-dashed border-white/10 p-8 text-center">
              <Ticket className="h-8 w-8 text-[#E8F4FF]/20 mx-auto mb-2" />
              <p className="text-[#E8F4FF]/50">Voce ainda nao possui chamados.</p>
              <Link 
                href="/portal/tickets/new" 
                className="mt-4 inline-block text-[#03DDDD] hover:underline text-sm"
              >
                Abrir meu primeiro chamado
              </Link>
            </Card>
          )}
        </div>
      </section>
    </div>
  )
}
