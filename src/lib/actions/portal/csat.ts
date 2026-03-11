'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { getTenantId } from '@/lib/get-tenant-id'
import { CsatSubmission } from '@/types/csat'

export async function submitCsatRating(input: CsatSubmission) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Não autenticado' }
  }

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) {
    return { error: 'Organização não encontrada' }
  }

  // Basic validation
  if (input.rating < 1 || input.rating > 5 || !Number.isInteger(input.rating)) {
    return { error: 'A avaliação deve ser um número entre 1 e 5.' }
  }

  // Ownership check: Only the requester can rate the ticket
  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .select('requester_id, status')
    .eq('id', input.ticket_id)
    .single()

  if (ticketError || !ticket) {
    return { error: 'Chamado não encontrado' }
  }

  if (ticket.requester_id !== user.id) {
    return { error: 'Você não tem permissão para avaliar este chamado' }
  }

  if (ticket.status !== 'resolved' && ticket.status !== 'closed') {
    return { error: 'O chamado deve estar resolvido ou fechado para ser avaliado' }
  }

  const { error } = await supabase
    .from('csat_ratings')
    .insert({
      ticket_id: input.ticket_id,
      user_id: user.id,
      tenant_id: tenantId,
      rating: input.rating,
      comment: input.comment || null
    })

  if (error) {
    if (error.code === '23505') {
      return { error: 'Você já avaliou este chamado.' }
    }
    console.error('Error submitting CSAT:', error)
    return { error: 'Erro ao enviar avaliação.' }
  }

  revalidatePath(`/portal/tickets/${input.ticket_id}`)
  return { success: true }
}
