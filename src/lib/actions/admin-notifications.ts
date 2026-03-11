'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'

const updateNotificationSchema = z.object({
  id: z.string().uuid(),
  field: z.enum(['email_enabled', 'in_app_enabled']),
  value: z.boolean(),
})

const EVENT_TYPES = [
  'ticket_created',
  'ticket_assigned',
  'ticket_replied',
  'ticket_resolved',
  'sla_warning',
  'sla_breached',
]

export async function listNotificationSettings() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) return []

  // Check if settings exist for the tenant
  let { data, error } = await supabase
    .from('notification_settings')
    .select('id, event_type, email_enabled, in_app_enabled')
    .eq('tenant_id', tenantId)

  if (error) {
    console.error('[admin-notifications] listNotificationSettings error:', error.message)
    return []
  }

  // If no rows exist, seed them
  if (!data || data.length === 0) {
    const seedData = EVENT_TYPES.map((event_type) => ({
      tenant_id: tenantId,
      event_type,
      email_enabled: true,
      in_app_enabled: true,
    }))

    const { data: seededData, error: seedError } = await supabase
      .from('notification_settings')
      .insert(seedData)
      .select('id, event_type, email_enabled, in_app_enabled')

    if (seedError) {
      console.error('[admin-notifications] seeding error:', seedError.message)
      return []
    }
    
    return seededData || []
  }

  return data
}

export const updateNotificationSetting = actionClient
  .schema(updateNotificationSchema)
  .action(async ({ parsedInput }) => {
    const { id, field, value } = parsedInput
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('NÃ£o autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('OrganizaÃ§Ã£o nÃ£o encontrada')

    const { error } = await supabase
      .from('notification_settings')
      .update({ [field]: value })
      .eq('id', id)
      .eq('tenant_id', tenantId)

    if (error) {
      console.error('[admin-notifications] updateNotificationSetting error:', error.message)
      throw new Error('Erro ao atualizar configuraÃ§Ã£o de notificaÃ§Ã£o.')
    }

    revalidatePath('/admin/notifications')
    return { success: true }
  })
