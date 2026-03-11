import { createClient } from '@/lib/supabase/server'

/**
 * Garante que o usuário é um atendente ou administrador.
 * Pode ser usado em Server Actions para controle de acesso (RBAC).
 */
export async function ensureAgent(supabase: any, userId: string) {
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('role')
    .eq('user_id', userId)
    .single()

  if (!profile || (profile.role !== 'admin' && profile.role !== 'atendente')) {
    throw new Error('Permissão insuficiente. Apenas atendentes podem realizar esta ação.')
  }
  return profile
}
