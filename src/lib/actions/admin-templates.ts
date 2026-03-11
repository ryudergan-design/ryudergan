'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'

const templateSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, 'Nome é obrigatório').max(100),
  content: z.string().min(1, 'Conteúdo é obrigatório').max(5000),
  category: z.string().max(100).optional().nullable(),
})

export async function listTemplates() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) return []

  const { data, error } = await supabase
    .from('canned_templates')
    .select('id, name, content, category, updated_at')
    .eq('tenant_id', tenantId)
    .order('name', { ascending: true })

  if (error) {
    console.error('[admin-templates] listTemplates error:', error.message)
    return []
  }

  return data
}

export const createTemplate = actionClient
  .schema(templateSchema.omit({ id: true }))
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { error } = await supabase
      .from('canned_templates')
      .insert({
        ...parsedInput,
        tenant_id: tenantId,
      })

    if (error) {
      console.error('[admin-templates] createTemplate error:', error.message)
      throw new Error('Erro ao criar template.')
    }

    revalidatePath('/admin/templates')
    return { success: true }
  })

export const updateTemplate = actionClient
  .schema(templateSchema.extend({ id: z.string().uuid() }))
  .action(async ({ parsedInput }) => {
    const { id, ...updateData } = parsedInput
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { error } = await supabase
      .from('canned_templates')
      .update({
        ...updateData,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id)
      .eq('tenant_id', tenantId)

    if (error) {
      console.error('[admin-templates] updateTemplate error:', error.message)
      throw new Error('Erro ao atualizar template.')
    }

    revalidatePath('/admin/templates')
    return { success: true }
  })

export const deleteTemplate = actionClient
  .schema(z.object({ id: z.string().uuid() }))
  .action(async ({ parsedInput }) => {
    const { id } = parsedInput
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { error } = await supabase
      .from('canned_templates')
      .delete()
      .eq('id', id)
      .eq('tenant_id', tenantId)

    if (error) {
      console.error('[admin-templates] deleteTemplate error:', error.message)
      throw new Error('Erro ao excluir template.')
    }

    revalidatePath('/admin/templates')
    return { success: true }
  })
