import { notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { getTicketTimeline } from "@/actions/tickets"
import { TicketDetail } from "@/components/tickets/ticket-detail"
import type { Metadata } from "next"
import type { Ticket } from "@/types/tickets"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TicketDetailPageProps {
  params: Promise<{ id: string }>
}

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export async function generateMetadata({
  params,
}: TicketDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const supabase = await createClient()

  const { data: ticket } = await supabase
    .from("tickets")
    .select("title")
    .eq("id", id)
    .single()

  if (!ticket) {
    return { title: "Chamado nao encontrado" }
  }

  return { title: ticket.title }
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function TicketDetailPage({
  params,
}: TicketDetailPageProps) {
  const { id } = await params
  const supabase = await createClient()

  // Fetch ticket with joined category, requester, and assignee
  const { data: ticket, error } = await supabase
    .from("tickets")
    .select(
      "*, category:categories(name, color), requester:user_profiles!requester_id(full_name), assignee:user_profiles!assigned_to(full_name)"
    )
    .eq("id", id)
    .single()

  if (error || !ticket) {
    notFound()
  }

  // Fetch timeline (comments + history merged chronologically)
  const timeline = await getTicketTimeline(id)

  return (
    <div className="container max-w-6xl py-6">
      <TicketDetail
        ticket={ticket as Ticket & { assignee?: { full_name: string } | null; attachment_paths?: string[] }}
        timeline={timeline}
      />
    </div>
  )
}
