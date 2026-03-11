'use server'

import { createClient } from '@/lib/supabase/server'
import { getTenantId } from '@/lib/get-tenant-id'

export async function searchKbArticles(query: string) {
  if (!query || query.length < 3) {
    return { data: [] }
  }

  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return { data: [] }
  }

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) {
    return { data: [] }
  }

  const { data: articles, error } = await (supabase.rpc as any)('search_knowledge_articles', {
    search_query: query,
    p_tenant_id: tenantId,
  })

  if (error) {
    console.error('[portal-knowledge] searchKbArticles error:', error.message)
    return { data: [] }
  }

  return { data: articles || [] }
}

export async function getCategories() {
  const supabase = await createClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return []
  }

  const tenantId = await getTenantId(supabase, user.id)
  if (!tenantId) {
    return []
  }

  const { data: categories, error } = await supabase
    .from('categories')
    .select('id, name')
    .eq('tenant_id', tenantId)
    .order('name')

  if (error) {
    console.error('[portal-knowledge] getCategories error:', error.message)
    return []
  }

  return categories || []
}
