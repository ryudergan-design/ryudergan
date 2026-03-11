'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTenantId } from '@/lib/get-tenant-id'
import { categorySchema } from '@/lib/schemas/admin'

const updateCategorySchema = categorySchema.extend({
  id: z.string().uuid(),
})

const deleteCategorySchema = z.object({
  id: z.string().uuid(),
})

export const createCategory = actionClient
  .schema(categorySchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { data, error } = await supabase
      .from('categories')
      .insert({
        ...parsedInput,
        tenant_id: tenantId,
      })
      .select()
      .single()

    if (error) {
      console.error('[admin-categories] createCategory error:', error.message)
      throw new Error('Erro ao criar categoria.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'create_category',
      entity_type: 'category',
      entity_id: data.id,
      new_data: data,
    })

    revalidatePath('/admin/departments')
    return { success: true }
  })

export const updateCategory = actionClient
  .schema(updateCategorySchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { id, ...fields } = parsedInput

    const { data: oldData } = await supabase
      .from('categories')
      .select()
      .eq('id', id)
      .single()

    const { error } = await supabase
      .from('categories')
      .update(fields)
      .eq('id', id)

    if (error) {
      console.error('[admin-categories] updateCategory error:', error.message)
      throw new Error('Erro ao atualizar categoria.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'update_category',
      entity_type: 'category',
      entity_id: id,
      old_data: oldData,
      new_data: fields,
    })

    revalidatePath('/admin/departments')
    return { success: true }
  })

export const deleteCategory = actionClient
  .schema(deleteCategorySchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { data: oldData } = await supabase
      .from('categories')
      .select()
      .eq('id', parsedInput.id)
      .single()

    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', parsedInput.id)

    if (error) {
      console.error('[admin-categories] deleteCategory error:', error.message)
      throw new Error('Erro ao excluir categoria.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'delete_category',
      entity_type: 'category',
      entity_id: parsedInput.id,
      old_data: oldData,
    })

    revalidatePath('/admin/departments')
    return { success: true }
  })
