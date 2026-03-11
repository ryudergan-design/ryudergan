'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'

const emailTemplateSchema = z.object({
  event_type: z.enum(['ticket_created', 'ticket_assigned', 'ticket_replied', 'ticket_resolved']),
  subject: z.string().min(1, 'Assunto é obrigatório').max(200),
  body: z.string().min(1, 'Corpo é obrigatório').max(5000),
})

export async function listEmailTemplates() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) return []

  const { data, error } = await supabase
    .from('email_templates')
    .select('id, event_type, subject, body')
    .eq('tenant_id', tenantId)

  if (error) {
    console.error('[admin-email-templates] listEmailTemplates error:', error.message)
    return []
  }

  return data
}

export const upsertEmailTemplate = actionClient
  .schema(emailTemplateSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { error } = await supabase
      .from('email_templates')
      .upsert({
        tenant_id: tenantId,
        ...parsedInput,
      }, {
        onConflict: 'tenant_id, event_type'
      })

    if (error) {
      console.error('[admin-email-templates] upsertEmailTemplate error:', error.message)
      throw new Error('Erro ao salvar template de e-mail.')
    }

    revalidatePath('/admin/email-templates')
    return { success: true }
  })
