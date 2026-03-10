import Link from "next/link"
import { Plus } from "lucide-react"

import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { TicketList } from "@/components/tickets/ticket-list"
import type { Ticket } from "@/types/tickets"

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

  // Build tickets query with server-side filtering
  let query = supabase
    .from("tickets")
    .select("*, category:categories(name, color)")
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

  // Fetch tickets and categories in parallel
  const [ticketsResult, categoriesResult] = await Promise.all([
    query,
    supabase.from("categories").select("id, name").order("name"),
  ])

  const tickets = (ticketsResult.data ?? []) as Ticket[]
  const categories = (categoriesResult.data ?? []) as {
    id: string
    name: string
  }[]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">
          Meus Chamados
        </h1>
        <Button asChild>
          <Link href="/portal/tickets/new">
            <Plus className="h-4 w-4 mr-1" />
            Novo Chamado
          </Link>
        </Button>
      </div>

      <TicketList tickets={tickets} categories={categories} />
    </div>
  )
}
