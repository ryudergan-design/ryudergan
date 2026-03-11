'use server'

import { z } from 'zod'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import { sendNotification } from '@/lib/notifications/send-notification'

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

  // Role check: Only solicitante or admin can create tickets through the portal
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role, full_name')
    .eq('user_id', user.id)
    .single()

  if (!profile || (profile.role !== 'solicitante' && profile.role !== 'admin')) {
    return { error: 'Acesso negado: apenas solicitantes podem abrir chamados no portal.' }
  }

  const rawData = {
    title: formData.get('title'),
    description: formData.get('description'),
    category_id: formData.get('category_id') || null,
    attachment_paths: formData.get('attachment_paths') || undefined,
  }

  const result = createTicketSchema.safeParse(rawData)

  if (!result.success) {
    const errorMsg = result.error.issues[0]?.message || 'Dados inválidos'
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
    .select('id, title')
    .single()

  if (ticketError) {
    console.error('[portal-tickets] createTicket error:', ticketError.message)
    return { error: 'Erro ao criar chamado. Tente novamente.' }
  }

  // Fire-and-forget notification: New ticket created via portal
  sendNotification({
    event: 'ticket_created',
    tenantId,
    recipientEmail: 'suporte@i9corp.com.br',
    data: {
      ticketTitle: ticket.title,
      ticketId: ticket.id,
      requesterName: profile.full_name || user.email,
      ticketUrl: `${process.env.NEXT_PUBLIC_APP_URL}/desk/tickets/${ticket.id}`,
    },
  }).catch(console.error)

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
