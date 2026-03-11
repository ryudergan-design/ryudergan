'use server'

import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'
import { 
  createArticleSchema, 
  updateArticleSchema, 
  createFromTicketSchema, 
  searchArticlesSchema 
} from '@/lib/validations/knowledge'
import { ArticleWithRelations, ArticleSearchResult } from '@/types/knowledge'
import { z } from 'zod'

/**
 * Helper to ensure user is admin or atendente.
 */
async function ensureAgent(supabase: any, userId: string) {
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('user_id', userId)
    .single()

  if (!profile || (profile.role !== 'admin' && profile.role !== 'atendente')) {
    throw new Error('Permissão insuficiente')
  }
  return profile
}

// ---------------------------------------------------------------------------
// createArticle
// ---------------------------------------------------------------------------
export const createArticle = actionClient
  .schema(createArticleSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    await ensureAgent(supabase, user.id)

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { data, error } = await supabase
      .from('knowledge_articles')
      .insert({
        title: parsedInput.title,
        content: parsedInput.content,
        category_id: parsedInput.category_id || null,
        source_ticket_id: parsedInput.source_ticket_id || null,
        tenant_id: tenantId,
        author_id: user.id,
        status: 'draft',
      })
      .select('*')
      .single()

    if (error) {
      console.error('Error creating article:', error)
      throw new Error('Erro ao criar artigo')
    }

    revalidatePath('/desk/knowledge')
    return data
  })

// ---------------------------------------------------------------------------
// updateArticle
// ---------------------------------------------------------------------------
export const updateArticle = actionClient
  .schema(updateArticleSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    await ensureAgent(supabase, user.id)

    const { id, ...fields } = parsedInput

    // If publishing, ensure category is set
    if (fields.status === 'published') {
      const { data: article } = await supabase
        .from('knowledge_articles')
        .select('category_id')
        .eq('id', id)
        .single()
      
      if (!fields.category_id && !article?.category_id) {
        throw new Error('Categoria obrigatória para publicar o artigo')
      }
    }

    const { data, error } = await supabase
      .from('knowledge_articles')
      .update(fields)
      .eq('id', id)
      .select('*')
      .single()

    if (error) {
      console.error('Error updating article:', error)
      throw new Error('Erro ao atualizar artigo')
    }

    revalidatePath('/desk/knowledge')
    revalidatePath(`/desk/knowledge/${id}`)
    revalidatePath('/portal/knowledge')
    return data
  })

// ---------------------------------------------------------------------------
// deleteArticle
// ---------------------------------------------------------------------------
export const deleteArticle = actionClient
  .schema(z.object({ id: z.string().uuid() }))
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    await ensureAgent(supabase, user.id)

    const { error } = await supabase
      .from('knowledge_articles')
      .delete()
      .eq('id', parsedInput.id)

    if (error) {
      console.error('Error deleting article:', error)
      throw new Error('Erro ao excluir artigo')
    }

    revalidatePath('/desk/knowledge')
    return { success: true }
  })

// ---------------------------------------------------------------------------
// togglePublish
// ---------------------------------------------------------------------------
export const togglePublish = actionClient
  .schema(z.object({ 
    id: z.string().uuid(), 
    status: z.enum(['draft', 'published']) 
  }))
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    await ensureAgent(supabase, user.id)

    if (parsedInput.status === 'published') {
      const { data: article } = await supabase
        .from('knowledge_articles')
        .select('category_id')
        .eq('id', parsedInput.id)
        .single()
      
      if (!article?.category_id) {
        throw new Error('Categoria obrigatória para publicar o artigo')
      }
    }

    const { data, error } = await supabase
      .from('knowledge_articles')
      .update({ status: parsedInput.status })
      .eq('id', parsedInput.id)
      .select('id, status')
      .single()

    if (error) {
      console.error('Error toggling publish:', error)
      throw new Error('Erro ao alterar status do artigo')
    }

    revalidatePath('/desk/knowledge')
    revalidatePath(`/desk/knowledge/${parsedInput.id}`)
    revalidatePath('/portal/knowledge')
    return data
  })

// ---------------------------------------------------------------------------
// createArticleFromTicket
// ---------------------------------------------------------------------------
export const createArticleFromTicket = actionClient
  .schema(createFromTicketSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Não autenticado')

    await ensureAgent(supabase, user.id)

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    // Fetch ticket and comments
    const { data: ticket } = await supabase
      .from('tickets')
      .select('title, description, category_id')
      .eq('id', parsedInput.ticketId)
      .single()

    const { data: comments } = await supabase
      .from('ticket_comments')
      .select('content')
      .eq('ticket_id', parsedInput.ticketId)
      .eq('is_internal', false)
      .order('created_at', { ascending: true })

    if (!ticket) throw new Error('Ticket não encontrado')

    // Prepare content
    let content = `## Descrição Original\n\n${ticket.description}\n\n`
    if (comments && comments.length > 0) {
      content += `## Solução / Conversa\n\n`
      content += comments.map(c => c.content).join('\n\n---\n\n')
    }

    const { data, error } = await supabase
      .from('knowledge_articles')
      .insert({
        title: `KB: ${ticket.title}`,
        content,
        category_id: ticket.category_id,
        source_ticket_id: parsedInput.ticketId,
        tenant_id: tenantId,
        author_id: user.id,
        status: 'draft',
      })
      .select('id')
      .single()

    if (error) {
      console.error('Error creating article from ticket:', error)
      throw new Error('Erro ao criar artigo a partir do ticket')
    }

    revalidatePath('/desk/knowledge')
    return data
  })

// ---------------------------------------------------------------------------
// Queries (standard functions, not safe actions for simpler read access)
// ---------------------------------------------------------------------------

export async function getArticles(filters?: { status?: string }) {
  const supabase = await createClient()
  
  let query = supabase
    .from('knowledge_articles')
    .select(`
      *,
      category:categories(id, name, color),
      author:user_profiles!author_id(full_name)
    `)
    .order('updated_at', { ascending: false })

  if (filters?.status) {
    query = query.eq('status', filters.status)
  }

  const { data, error } = await query

  if (error) {
    console.error('Error fetching articles:', error)
    return []
  }

  return data as unknown as ArticleWithRelations[]
}

export async function getArticle(id: string) {
  const supabase = await createClient()
  
  const { data, error } = await supabase
    .from('knowledge_articles')
    .select(`
      *,
      category:categories(id, name, color),
      author:user_profiles!author_id(full_name)
    `)
    .eq('id', id)
    .single()

  if (error) {
    console.error('Error fetching article:', error)
    return null
  }

  return data as unknown as ArticleWithRelations
}

export async function searchArticles(query: string, status?: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) return []

  const { data, error } = await supabase.rpc('search_knowledge_articles_agent', {
    search_query: query,
    p_tenant_id: tenantId,
    p_status: status || null
  })

  if (error) {
    console.error('Error searching articles:', error)
    return []
  }

  return data as ArticleSearchResult[]
}
