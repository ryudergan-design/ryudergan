'use server'

import { revalidatePath } from 'next/cache'
import { actionClient } from '@/lib/safe-action'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTenantId } from '@/lib/get-tenant-id'
import { createUserSchema, updateUserSchema, toggleActiveSchema } from '@/lib/schemas/admin-users'

export const listUsers = actionClient
  .action(async () => {
    const supabase = await createClient()
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    if (!currentUser) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, currentUser.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    // 1. Fetch user profiles for this tenant
    const { data: profiles, error: profileError } = await supabase
      .from('user_profiles')
      .select(`
        id,
        full_name,
        role,
        is_active,
        department_id,
        departments (
          name
        )
      `)
      .eq('organization_id', tenantId)

    if (profileError) {
      console.error('[admin-users] listUsers profile error:', profileError.message)
      throw new Error('Erro ao buscar perfis de usuários.')
    }

    // 2. Fetch auth user data to get email and last_sign_in_at
    const adminClient = createAdminClient()
    const { data: { users: authUsers }, error: authError } = await adminClient.auth.admin.listUsers()

    if (authError) {
      console.error('[admin-users] listUsers auth error:', authError.message)
      throw new Error('Erro ao buscar dados de autenticação.')
    }

    // 3. Merge profiles with auth data
    const mergedUsers = profiles.map(profile => {
      const authUser = authUsers.find(u => u.id === profile.id)
      return {
        user_id: profile.id,
        full_name: profile.full_name,
        email: authUser?.email || '',
        role: profile.role,
        is_active: profile.is_active,
        department_id: profile.department_id,
        department_name: (profile.departments as any)?.name || null,
        last_sign_in_at: authUser?.last_sign_in_at || null,
      }
    })

    return mergedUsers
  })

export const createUser = actionClient
  .schema(createUserSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    if (!currentUser) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, currentUser.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const adminClient = createAdminClient()

    let newUserId: string | undefined

    if (parsedInput.creation_mode === 'invite') {
      const { data: authData, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
        parsedInput.email,
        { data: { full_name: parsedInput.full_name } }
      )
      if (inviteError) {
        if (inviteError.message.includes('already registered')) {
          throw new Error('Usuário já registrado no sistema.')
        }
        console.error('[admin-users] createUser invite error:', inviteError.message)
        throw new Error('Erro ao convidar usuário: ' + inviteError.message)
      }
      newUserId = authData.user?.id
    } else {
      const { data: authData, error: createError } = await adminClient.auth.admin.createUser({
        email: parsedInput.email,
        password: parsedInput.temp_password,
        email_confirm: true,
        user_metadata: { full_name: parsedInput.full_name }
      })
      if (createError) {
        if (createError.message.includes('already registered')) {
          throw new Error('Usuário já registrado no sistema.')
        }
        console.error('[admin-users] createUser direct error:', createError.message)
        throw new Error('Erro ao criar usuário: ' + createError.message)
      }
      newUserId = authData.user?.id
    }

    if (!newUserId) throw new Error('Falha ao obter ID do novo usuário.')

    // Insert user profile
    const { error: profileError } = await adminClient
      .from('user_profiles')
      .upsert({
        id: newUserId,
        full_name: parsedInput.full_name,
        role: parsedInput.role,
        department_id: parsedInput.department_id,
        organization_id: tenantId,
        is_active: true
      })

    if (profileError) {
      console.error('[admin-users] createUser profile error:', profileError.message)
      throw new Error('Erro ao criar perfil do usuário.')
    }

    // Audit log
    await adminClient.from('audit_logs').insert({
      actor_id: currentUser.id,
      action: 'create_user',
      entity_type: 'user',
      entity_id: newUserId,
      new_data: {
        email: parsedInput.email,
        full_name: parsedInput.full_name,
        role: parsedInput.role,
        department_id: parsedInput.department_id,
        creation_mode: parsedInput.creation_mode
      },
    })

    revalidatePath('/admin/users')
    return { success: true }
  })

export const updateUser = actionClient
  .schema(updateUserSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    if (!currentUser) throw new Error('Não autenticado')

    const tenantId = await getTenantId(supabase, currentUser.id)
    if (!tenantId) throw new Error('Organização não encontrada')

    const { user_id, ...fields } = parsedInput

    const { data: oldData } = await supabase
      .from('user_profiles')
      .select()
      .eq('id', user_id)
      .single()

    const { error } = await supabase
      .from('user_profiles')
      .update(fields)
      .eq('id', user_id)

    if (error) {
      console.error('[admin-users] updateUser error:', error.message)
      throw new Error('Erro ao atualizar usuário.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: currentUser.id,
      action: 'update_user',
      entity_type: 'user',
      entity_id: user_id,
      old_data: oldData,
      new_data: fields,
    })

    revalidatePath('/admin/users')
    return { success: true }
  })

export const toggleUserActive = actionClient
  .schema(toggleActiveSchema)
  .action(async ({ parsedInput }) => {
    const supabase = await createClient()
    const { data: { user: currentUser } } = await supabase.auth.getUser()
    if (!currentUser) throw new Error('Não autenticado')

    const { user_id, is_active } = parsedInput

    const { error } = await supabase
      .from('user_profiles')
      .update({ is_active })
      .eq('id', user_id)

    if (error) {
      console.error('[admin-users] toggleUserActive error:', error.message)
      throw new Error('Erro ao alterar status do usuário.')
    }

    const adminClient = createAdminClient()
    await adminClient.from('audit_logs').insert({
      actor_id: currentUser.id,
      action: is_active ? 'activate_user' : 'deactivate_user',
      entity_type: 'user',
      entity_id: user_id,
      new_data: { is_active },
    })

    revalidatePath('/admin/users')
    return { success: true }
  })
