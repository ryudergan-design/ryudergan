'use server'

import { z } from 'zod'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import type { AttachmentMeta } from '@/types/tickets'

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
]

const IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
]

/**
 * Upload a file attachment to Supabase Storage.
 * Uses raw server action (not safe-action) because FormData with files
 * is easier to handle directly.
 *
 * Storage path: {tenant_id}/{ticketId}/{timestamp}_{filename}
 */
export async function uploadAttachment(
  formData: FormData
): Promise<{ data?: AttachmentMeta; error?: string }> {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return { error: 'Voce precisa estar autenticado para enviar arquivos' }
    }

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) {
      return { error: 'Organizacao nao encontrada' }
    }

    const ticketId = formData.get('ticketId') as string
    if (!ticketId) {
      return { error: 'ID do ticket obrigatorio' }
    }

    const file = formData.get('file') as File
    if (!file || !(file instanceof File)) {
      return { error: 'Arquivo obrigatorio' }
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return { error: 'Arquivo excede o limite de 10MB' }
    }

    // Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return { error: `Tipo de arquivo nao permitido: ${file.type}` }
    }

    // Build storage path
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_')
    const storagePath = `${tenantId}/${ticketId}/${Date.now()}_${sanitizedName}`

    // Read file into buffer for server upload
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const { error: uploadError } = await supabase.storage
      .from('attachments')
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      })

    if (uploadError) {
      console.error('Upload error:', uploadError)
      return { error: 'Erro ao enviar arquivo para o storage' }
    }

    const { data: urlData } = supabase.storage
      .from('attachments')
      .getPublicUrl(storagePath)

    const isImage = IMAGE_MIME_TYPES.includes(file.type)

    const meta: AttachmentMeta = {
      path: storagePath,
      filename: file.name,
      size: file.size,
      mime_type: file.type,
      is_image: isImage,
    }

    return {
      data: {
        ...meta,
        // Add publicUrl as extra field for client use
        path: storagePath,
        publicUrl: urlData.publicUrl,
      },
    }
  } catch (err) {
    console.error('Upload action error:', err)
    return { error: 'Erro inesperado ao enviar arquivo' }
  }
}

/**
 * Get the public URL for a storage path.
 */
export async function getAttachmentUrl(path: string): Promise<string | null> {
  const supabase = await createClient()
  const { data } = supabase.storage.from('attachments').getPublicUrl(path)
  return data?.publicUrl ?? null
}

/**
 * Delete a file from Supabase Storage.
 */
export const deleteAttachment = actionClient
  .schema(z.object({ path: z.string().min(1) }))
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      throw new Error('Voce precisa estar autenticado')
    }

    const { error } = await supabase.storage
      .from('attachments')
      .remove([parsedInput.path])

    if (error) {
      console.error('Delete attachment error:', error)
      throw new Error('Erro ao remover arquivo')
    }

    return { success: true }
  })
