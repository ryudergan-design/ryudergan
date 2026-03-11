'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTenantId } from '@/lib/get-tenant-id'
import { departmentSchema } from '@/lib/schemas/admin'

const updateDepartmentSchema = departmentSchema.extend({
  id: z.string().uuid(),
})

const deleteDepartmentSchema = z.object({
  id: z.string().uuid(),
})

export const createDepartment = actionClient
  .schema(departmentSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { data, error } = await supabase
      .from('departments')
      .insert({
        ...parsedInput,
        tenant_id: tenantId,
      })
      .select()
      .single()

    if (error) {
      console.error('[admin-departments] createDepartment error:', error.message)
      throw new Error('Erro ao criar departamento.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'create_department',
      entity_type: 'department',
      entity_id: data.id,
      new_data: data,
    })

    revalidatePath('/admin/departments')
    return { success: true }
  })

export const updateDepartment = actionClient
  .schema(updateDepartmentSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { id, ...fields } = parsedInput

    const { data: oldData } = await supabase
      .from('departments')
      .select()
      .eq('id', id)
      .single()

    const { error } = await supabase
      .from('departments')
      .update(fields)
      .eq('id', id)

    if (error) {
      console.error('[admin-departments] updateDepartment error:', error.message)
      throw new Error('Erro ao atualizar departamento.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'update_department',
      entity_type: 'department',
      entity_id: id,
      old_data: oldData,
      new_data: fields,
    })

    revalidatePath('/admin/departments')
    return { success: true }
  })

export const deleteDepartment = actionClient
  .schema(deleteDepartmentSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { data: oldData } = await supabase
      .from('departments')
      .select()
      .eq('id', parsedInput.id)
      .single()

    const { error } = await supabase
      .from('departments')
      .delete()
      .eq('id', parsedInput.id)

    if (error) {
      console.error('[admin-departments] deleteDepartment error:', error.message)
      throw new Error('Erro ao excluir departamento.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'delete_department',
      entity_type: 'department',
      entity_id: parsedInput.id,
      old_data: oldData,
    })

    revalidatePath('/admin/departments')
    return { success: true }
  })
