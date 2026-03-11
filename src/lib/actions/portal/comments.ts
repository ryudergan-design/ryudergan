'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { sendNotification } from '@/lib/notifications/send-notification'

const replySchema = z.object({
  ticket_id: z.string().uuid(),
  content: z.string().min(1, 'A resposta não pode estar vazia').max(5000, 'A resposta é muito longa'),
  attachment_paths: z.array(z.string()).optional(),
})

export async function addReply(input: { ticket_id: string; content: string; attachment_paths?: string[] }) {
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('full_name')
    .eq('user_id', user.id)
    .single()

  const validatedFields = replySchema.safeParse(input)
  if (!validatedFields.success) {
    return { error: validatedFields.error.flatten().fieldErrors.content?.[0] || 'Dados inválidos' }
  }

  const { data: ticket, error: ticketError } = await supabase
    .from('tickets')
    .select('status, title, requester_id, assigned_to, tenant_id')
    .eq('id', input.ticket_id)
    .single()

  if (ticketError || !ticket) {
    return { error: 'Chamado não encontrado' }
  }

  if (ticket.requester_id !== user.id) {
    return { error: 'Você não tem permissão para responder a este chamado' }
  }

  if (ticket.status === 'closed') {
    return { error: 'Este chamado foi encerrado e não aceita novas respostas.' }
  }

  const { error: commentError } = await supabase
    .from('ticket_comments')
    .insert({
      ticket_id: input.ticket_id,
      author_id: user.id,
      content: input.content,
      is_internal: false,
      attachment_paths: input.attachment_paths ?? [],
    })

  if (commentError) {
    return { error: 'Erro ao enviar resposta' }
  }

  // Fire-and-forget notification: Reply from requester to agent
  if (ticket.assigned_to) {
    const { data: authUser } = await supabase.auth.admin.getUserById(ticket.assigned_to)
    if (authUser?.user?.email) {
      const { data: assigneeProfile } = await supabase
        .from('user_profiles')
        .select('full_name')
        .eq('user_id', ticket.assigned_to)
        .single()

      sendNotification({
        event: 'ticket_replied',
        tenantId: ticket.tenant_id,
        recipientEmail: authUser.user.email,
        recipientName: assigneeProfile?.full_name,
        data: {
          ticketTitle: ticket.title,
          ticketId: input.ticket_id,
          replierName: profile?.full_name || 'Solicitante',
          replyPreview: input.content.substring(0, 100),
          ticketUrl: `${process.env.NEXT_PUBLIC_APP_URL}/desk/tickets/${input.ticket_id}`,
        },
      }).catch(console.error)
    }
  }

  // Auto-reopen: If ticket is resolved, change back to open
  if (ticket.status === 'resolved') {
    const { error: updateError } = await supabase
      .from('tickets')
      .update({ status: 'open' })
      .eq('id', input.ticket_id)
    
    if (updateError) {
      console.error('Error auto-reopening ticket:', updateError)
    }
  }

  revalidatePath(`/portal/tickets/${input.ticket_id}`)
  return { success: true }
}
