'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const createTicketSchema = z.object({
  title: z.string().min(1, 'Titulo e obrigatorio').max(200),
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
      throw new Error('Voce precisa estar logado para criar um ticket.')
    }

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) {
      throw new Error('Organizacao nao encontrada. Contate o administrador.')
    }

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
      .select('id')
      .single()

    if (error) {
      console.error('[ticket-actions] createTicket error:', error.message)
      throw new Error('Erro ao criar ticket. Tente novamente.')
    }

    revalidatePath('/desk')
    return { id: data.id }
  })

export const updateTicket = actionClient
  .schema(updateTicketSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { id, ...fields } = parsedInput

    // Remove undefined fields to avoid overwriting with null
    const updateData: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        updateData[key] = value
      }
    }

    if (Object.keys(updateData).length === 0) {
      return { success: true }
    }

    const { error } = await supabase
      .from('tickets')
      .update(updateData)
      .eq('id', id)

    if (error) {
      console.error('[ticket-actions] updateTicket error:', error.message)
      throw new Error('Erro ao atualizar ticket. Tente novamente.')
    }

    revalidatePath('/desk')
    return { success: true }
  })

export const assignTicket = actionClient
  .schema(assignTicketSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()

    const { error } = await supabase
      .from('tickets')
      .update({ assigned_to: parsedInput.assigned_to })
      .eq('id', parsedInput.ticket_id)

    if (error) {
      console.error('[ticket-actions] assignTicket error:', error.message)
      throw new Error('Erro ao atribuir ticket. Tente novamente.')
    }

    revalidatePath('/desk')
    return { success: true }
  })

export const addTicketRelation = actionClient
  .schema(addRelationSchema)
  .action(async ({ parsedInput }) => {
    if (parsedInput.ticket_id === parsedInput.related_ticket_id) {
      throw new Error('Um ticket nao pode ser relacionado a si mesmo.')
    }

    const supabase = await createClient()

    const { error } = await supabase.from('ticket_relations').insert({
      ticket_id: parsedInput.ticket_id,
      related_ticket_id: parsedInput.related_ticket_id,
      relation_type: parsedInput.relation_type,
    })

    if (error) {
      console.error('[ticket-actions] addTicketRelation error:', error.message)
      if (error.code === '23505') {
        throw new Error('Essa relacao ja existe.')
      }
      throw new Error('Erro ao adicionar relacao. Tente novamente.')
    }

    revalidatePath('/desk')
    return { success: true }
  })

export const removeTicketRelation = actionClient
  .schema(removeRelationSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()

    const { error } = await supabase
      .from('ticket_relations')
      .delete()
      .eq('id', parsedInput.id)

    if (error) {
      console.error('[ticket-actions] removeTicketRelation error:', error.message)
      throw new Error('Erro ao remover relacao. Tente novamente.')
    }

    revalidatePath('/desk')
    return { success: true }
  })
