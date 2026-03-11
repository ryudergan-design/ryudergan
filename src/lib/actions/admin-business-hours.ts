'use server'

import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTenantId } from '@/lib/get-tenant-id'
import { businessHoursSchema } from '@/lib/schemas/admin-sla'

export async function getBusinessHours() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) return null

  const { data, error } = await supabase
    .from('business_hours_config')
    .select('*')
    .eq('tenant_id', tenantId)
    .maybeSingle()

  if (error) {
    console.error('[admin-business-hours] getBusinessHours error:', error.message)
    return null
  }

  if (!data) {
    // Default config: Mon-Fri, 08:00-18:00, America/Sao_Paulo
    return {
      start_hour: 8,
      start_minute: 0,
      end_hour: 18,
      end_minute: 0,
      working_days: [1, 2, 3, 4, 5],
      timezone: 'America/Sao_Paulo',
    }
  }

  return data
}

export const updateBusinessHours = actionClient
  .schema(businessHoursSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('NÃ£o autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('OrganizaÃ§Ã£o nÃ£o encontrada')

    const { error } = await supabase
      .from('business_hours_config')
      .upsert({
        ...parsedInput,
        tenant_id: tenantId,
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'tenant_id'
      })

    if (error) {
      console.error('[admin-business-hours] updateBusinessHours error:', error.message)
      throw new Error('Erro ao atualizar horÃ¡rio de funcionamento.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: user.id,
      action: 'update_business_hours',
      entity_type: 'business_hours',
      entity_id: tenantId,
      new_data: parsedInput,
    })

    revalidatePath('/admin/business-hours')
    return { success: true }
  })
