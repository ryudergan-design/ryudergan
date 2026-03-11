'use server'

import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTenantId } from '@/lib/get-tenant-id'
import { createSlaPolicySchema, updateSlaPolicySchema } from '@/lib/schemas/admin-sla'
import { z } from 'zod'

export async function listSlaPolicies() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) return []

  const { data, error } = await supabase
    .from('sla_policies')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('[admin-sla] listSlaPolicies error:', error.message)
    return []
  }

  return data || []
}

export const createSlaPolicy = actionClient
  .schema(createSlaPolicySchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { data, error } = await supabase
      .from('sla_policies')
      .insert({
        ...parsedInput,
        tenant_id: tenantId,
      })
      .select()
      .single()

    if (error) {
      console.error('[admin-sla] createSlaPolicy error:', error.message)
      throw new Error('Erro ao criar política SLA.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'create_sla_policy',
      entity_type: 'sla_policy',
      entity_id: data.id,
      new_data: data,
    })

    revalidatePath('/admin/sla')
    return { success: true }
  })

export const updateSlaPolicy = actionClient
  .schema(updateSlaPolicySchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { id, ...fields } = parsedInput

    const { data: oldData } = await supabase
      .from('sla_policies')
      .select()
      .eq('id', id)
      .single()

    const { error } = await supabase
      .from('sla_policies')
      .update(fields)
      .eq('id', id)

    if (error) {
      console.error('[admin-sla] updateSlaPolicy error:', error.message)
      throw new Error('Erro ao atualizar política SLA.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'update_sla_policy',
      entity_type: 'sla_policy',
      entity_id: id,
      old_data: oldData,
      new_data: fields,
    })

    revalidatePath('/admin/sla')
    return { success: true }
  })

const toggleSlaPolicySchema = z.object({
  id: z.string().uuid(),
  is_active: z.boolean(),
})

export const toggleSlaPolicyActive = actionClient
  .schema(toggleSlaPolicySchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const { id, is_active } = parsedInput

    const { error } = await supabase
      .from('sla_policies')
      .update({ is_active })
      .eq('id', id)

    if (error) {
      console.error('[admin-sla] toggleSlaPolicyActive error:', error.message)
      throw new Error('Erro ao alterar status da política SLA.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'toggle_sla_policy',
      entity_type: 'sla_policy',
      entity_id: id,
      new_data: { is_active },
    })

    revalidatePath('/admin/sla')
    return { success: true }
  })

export async function getSlaPolicy(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) throw new Error('Organização não encontrada')

  const { data, error } = await supabase
    .from('sla_policies')
    .select('*')
    .eq('id', id)
    .eq('tenant_id', tenantId)
    .single()

  if (error) {
    console.error('[admin-sla] getSlaPolicy error:', error.message)
    throw new Error('Erro ao buscar política SLA.')
  }

  return data
}
