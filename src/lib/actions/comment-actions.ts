'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { sendNotification } from '@/lib/notifications/send-notification'

const addCommentSchema = z.object({
  ticket_id: z.string().uuid(),
  content: z.string().min(1, 'O conteúdo é obrigatório'),
  is_internal: z.boolean().default(false),
  attachment_paths: z.array(z.string()).default([]),
})

/**
 * Adiciona um comentário (resposta ou nota interna) a um ticket.
 */
export const addComment = actionClient
  .schema(addCommentSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      throw new Error('Não autenticado')
    }

    // Se for nota interna, verificar se é atendente
    if (parsedInput.is_internal) {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('user_id', user.id)
        .single()

      if (!profile || (profile.role !== 'admin' && profile.role !== 'atendente')) {
        throw new Error('Apenas atendentes podem criar notas internas.')
      }
    }

    const { data: ticket } = await supabase
      .from('tickets')
      .select('title, tenant_id, requester_id, requester:user_profiles!requester_id(full_name)')
      .eq('id', parsedInput.ticket_id)
      .single()

    const { error } = await supabase.from('ticket_comments').insert({
      ticket_id: parsedInput.ticket_id,
      author_id: user.id,
      content: parsedInput.content,
      is_internal: parsedInput.is_internal,
      attachment_paths: parsedInput.attachment_paths,
    })

    if (error) {
      console.error('[comment-actions] addComment error:', error.message)
      throw new Error('Erro ao adicionar comentário. Tente novamente.')
    }

    // Fire-and-forget notification: Public reply to requester
    if (!parsedInput.is_internal && ticket) {
      const { data: authUser } = await supabase.auth.admin.getUserById(ticket.requester_id)
      if (authUser?.user?.email) {
        const { data: actorProfile } = await supabase
          .from('user_profiles')
          .select('full_name')
          .eq('user_id', user.id)
          .single()

        sendNotification({
          event: 'ticket_replied',
          tenantId: ticket.tenant_id,
          recipientEmail: authUser.user.email,
          recipientName: (ticket.requester as any)?.full_name,
          data: {
            ticketTitle: ticket.title,
            ticketId: parsedInput.ticket_id,
            replierName: actorProfile?.full_name || 'Atendente',
            replyPreview: parsedInput.content.substring(0, 100),
            ticketUrl: `${process.env.NEXT_PUBLIC_APP_URL}/portal/tickets/${parsedInput.ticket_id}`,
          },
        }).catch(console.error)
      }
    }

    revalidatePath('/desk')
    return { success: true }
  })
