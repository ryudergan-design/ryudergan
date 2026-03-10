'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'

const addCommentSchema = z.object({
  ticket_id: z.string().uuid(),
  content: z.string().min(1, 'Conteudo obrigatorio'),
  is_internal: z.boolean().default(false),
  attachment_paths: z.array(z.string()).default([]),
})

export const addComment = actionClient
  .schema(addCommentSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      throw new Error('Voce precisa estar autenticado para comentar')
    }

    const { data, error } = await supabase
      .from('ticket_comments')
      .insert({
        ticket_id: parsedInput.ticket_id,
        author_id: user.id,
        content: parsedInput.content,
        is_internal: parsedInput.is_internal,
        attachment_paths: parsedInput.attachment_paths,
      })
      .select('*, author:user_profiles!author_id(full_name, avatar_url)')
      .single()

    if (error) {
      console.error('Error adding comment:', error)
      throw new Error('Erro ao adicionar comentario')
    }

    revalidatePath('/desk')
    return data
  })
