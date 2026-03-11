'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import { ensureAgent } from './utils'
import { sendNotification } from '@/lib/notifications/send-notification'

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------

const createTicketSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório').max(200),
  description: z.string().default(''),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  category_id: z.string().uuid().optional(),
})

const updateTicketSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['open', 'in_progress', 'awaiting_client', 'resolved', 'closed']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).optional(),
  category_id: z.string().uuid().nullable().optional(),
  department_id: z.string().uuid().nullable().optional(),
  assigned_to: z.string().uuid().nullable().optional(),
  due_at: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
})

const assignTicketSchema = z.object({
  ticket_id: z.string().uuid(),
  assigned_to: z.string().uuid().nullable(),
})

const addRelationSchema = z.object({
  ticket_id: z.string().uuid(),
  related_ticket_id: z.string().uuid(),
  relation_type: z
    .enum(['related', 'blocks', 'blocked_by', 'duplicate'])
    .default('related'),
})

const removeRelationSchema = z.object({
  id: z.string().uuid(),
})

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export const createTicket = actionClient
  .schema(createTicketSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      throw new Error('Você precisa estar logado para criar um ticket.')
    }

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) {
      throw new Error('Organização não encontrada. Contate o administrador.')
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('full_name')
      .eq('user_id', user.id)
      .single()

    const { data, error } = await supabase
      .from('tickets')
      .insert({
        title: parsedInput.title,
        description: parsedInput.description,
        priority: parsedInput.priority,
        category_id: parsedInput.category_id ?? null,
        requester_id: user.id,
        tenant_id: tenantId,
        status: 'open',
        tags: [],
      })
      .select('id, title')
      .single()

    if (error) {
      console.error('[ticket-actions] createTicket error:', error.message)
      throw new Error('Erro ao criar ticket. Tente novamente.')
    }

    // Fire-and-forget notification: New ticket created
    sendNotification({
      event: 'ticket_created',
      tenantId,
      recipientEmail: 'suporte@i9corp.com.br', // Should be a shared config
      data: {
        ticketTitle: data.title,
        ticketId: data.id,
        requesterName: profile?.full_name || user.email,
        ticketUrl: `${process.env.NEXT_PUBLIC_APP_URL}/desk/tickets/${data.id}`,
      },
    }).catch(console.error)

    revalidatePath('/desk')
    return { id: data.id }
  })

export const updateTicket = actionClient
  .schema(updateTicketSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    // Verificar se é atendente
    await ensureAgent(supabase, user.id)

    const { id, ...fields } = parsedInput

    // Remover campos undefined
    const updateData: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        updateData[key] = value
      }
    }

    if (Object.keys(updateData).length === 0) {
      return { success: true }
    }

    const { data: oldTicket } = await supabase
      .from('tickets')
      .select('status, title, requester_id, tenant_id, requester:user_profiles!requester_id(full_name, user_id)')
      .eq('id', id)
      .single()

    const { error } = await supabase
      .from('tickets')
      .update(updateData)
      .eq('id', id)

    if (error) {
      console.error('[ticket-actions] updateTicket error:', error.message)
      throw new Error('Erro ao atualizar ticket. Tente novamente.')
    }

    // Fire-and-forget notification: Ticket resolved
    if (updateData.status === 'resolved' && oldTicket?.status !== 'resolved' && oldTicket) {
      const { data: authUser } = await supabase.auth.admin.getUserById(oldTicket.requester_id)
      if (authUser?.user?.email) {
        const { data: actorProfile } = await supabase
          .from('user_profiles')
          .select('full_name')
          .eq('user_id', user.id)
          .single()

        sendNotification({
          event: 'ticket_resolved',
          tenantId: oldTicket.tenant_id,
          recipientEmail: authUser.user.email,
          recipientName: (oldTicket.requester as any)?.full_name,
          data: {
            ticketTitle: oldTicket.title,
            ticketId: id,
            resolverName: actorProfile?.full_name || 'Atendente',
            ticketUrl: `${process.env.NEXT_PUBLIC_APP_URL}/portal/tickets/${id}`,
          },
        }).catch(console.error)
      }
    }

    revalidatePath('/desk')
    return { success: true }
  })

export const assignTicket = actionClient
  .schema(assignTicketSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    // Verificar se é atendente
    await ensureAgent(supabase, user.id)

    const { data: ticket } = await supabase
      .from('tickets')
      .select('title, tenant_id, assigned_to')
      .eq('id', parsedInput.ticket_id)
      .single()

    const { error } = await supabase
      .from('tickets')
      .update({ assigned_to: parsedInput.assigned_to })
      .eq('id', parsedInput.ticket_id)

    if (error) {
      console.error('[ticket-actions] assignTicket error:', error.message)
      throw new Error('Erro ao atribuir ticket. Tente novamente.')
    }

    // Fire-and-forget notification: Ticket assigned
    if (parsedInput.assigned_to && parsedInput.assigned_to !== ticket?.assigned_to && ticket) {
      const { data: authUser } = await supabase.auth.admin.getUserById(parsedInput.assigned_to)
      if (authUser?.user?.email) {
        const { data: actorProfile } = await supabase
          .from('user_profiles')
          .select('full_name')
          .eq('user_id', user.id)
          .single()

        const { data: assigneeProfile } = await supabase
          .from('user_profiles')
          .select('full_name')
          .eq('user_id', parsedInput.assigned_to)
          .single()

        sendNotification({
          event: 'ticket_assigned',
          tenantId: ticket.tenant_id,
          recipientEmail: authUser.user.email,
          recipientName: assigneeProfile?.full_name,
          data: {
            ticketTitle: ticket.title,
            ticketId: parsedInput.ticket_id,
            assigneeName: assigneeProfile?.full_name || 'Atendente',
            assignerName: actorProfile?.full_name || 'Colega',
            ticketUrl: `${process.env.NEXT_PUBLIC_APP_URL}/desk/tickets/${parsedInput.ticket_id}`,
          },
        }).catch(console.error)
      }
    }

    revalidatePath('/desk')
    return { success: true }
  })

export const addTicketRelation = actionClient
  .schema(addRelationSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    // Verificar se é atendente
    await ensureAgent(supabase, user.id)

    if (parsedInput.ticket_id === parsedInput.related_ticket_id) {
      throw new Error('Um ticket não pode ser relacionado a si mesmo.')
    }

    const { error } = await supabase.from('ticket_relations').insert({
      ticket_id: parsedInput.ticket_id,
      related_ticket_id: parsedInput.related_ticket_id,
      relation_type: parsedInput.relation_type,
    })

    if (error) {
      console.error('[ticket-actions] addTicketRelation error:', error.message)
      if (error.code === '23505') {
        throw new Error('Esta relação já existe.')
      }
      throw new Error('Erro ao adicionar relação. Tente novamente.')
    }

    revalidatePath('/desk')
    return { success: true }
  })

export const removeTicketRelation = actionClient
  .schema(removeRelationSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    // Verificar se é atendente
    await ensureAgent(supabase, user.id)

    const { error } = await supabase
      .from('ticket_relations')
      .delete()
      .eq('id', parsedInput.id)

    if (error) {
      console.error('[ticket-actions] removeTicketRelation error:', error.message)
      throw new Error('Erro ao remover relação. Tente novamente.')
    }

    revalidatePath('/desk')
    return { success: true }
  })
