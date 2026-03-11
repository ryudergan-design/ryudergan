'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'

const createTicketSchema = z.object({
  title: z.string().min(3, 'O título deve ter pelo menos 3 caracteres').max(200, 'O título deve ter no máximo 200 caracteres'),
  description: z.string().min(10, 'A descrição deve ter pelo menos 10 caracteres').max(5000, 'A descrição deve ter no máximo 5000 caracteres'),
  category_id: z.string().uuid().optional().nullable(),
  attachment_paths: z.string().optional(),
})

export async function createTicket(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    redirect('/login')
  }

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) {
    return { error: 'Organização não encontrada. Contate o suporte.' }
  }

  const rawData = {
    title: formData.get('title'),
    description: formData.get('description'),
    category_id: formData.get('category_id') || null,
    attachment_paths: formData.get('attachment_paths'),
  }

  const result = createTicketSchema.safeParse(rawData)

  if (!result.success) {
    const errorMsg = result.error.errors[0]?.message || 'Dados inválidos'
    return { error: errorMsg }
  }

  const { title, description, category_id, attachment_paths } = result.data

  // 1. Create the ticket
  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .insert({
      title,
      description,
      category_id: category_id || null,
      priority: 'medium',
      status: 'open',
      requester_id: user.id,
      tenant_id: tenantId,
    })
    .select('id')
    .single()

  if (ticketError) {
    console.error('[portal-tickets] createTicket error:', ticketError.message)
    return { error: 'Erro ao criar chamado. Tente novamente.' }
  }

  // 2. Handle attachments if any
  if (attachment_paths) {
    const paths = attachment_paths.split(',').filter(Boolean)
    if (paths.length > 0) {
      const { error: commentError } = await supabase
        .from('ticket_comments')
        .insert({
          ticket_id: ticket.id,
          author_id: user.id,
          content: 'Arquivos anexados ao chamado.',
          is_internal: false,
          attachment_paths: paths,
        })
      
      if (commentError) {
        console.error('[portal-tickets] attachment comment error:', commentError.message)
        // We don't return error here because the ticket was already created
      }
    }
  }

  redirect(`/portal/tickets/${ticket.id}`)
}
