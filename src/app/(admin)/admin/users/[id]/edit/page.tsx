import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { UserForm } from '@/components/admin/user-form'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'

export const metadata: Metadata = {
  title: 'Editar Usuário | Admin',
  description: 'Editar informações de um usuário',
}

interface EditUserPageProps {
  params: {
    id: string
  }
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const supabase = await createClient()
  const adminClient = createAdminClient()
  
  // 1. Fetch user profile
  const { data: profile, error: profileError } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', params.id)
    .single()

  if (profileError || !profile) {
    notFound()
  }

  // 2. Fetch auth user to get email
  const { data: authUser, error: authError } = await adminClient.auth.admin.getUserById(params.id)

  if (authError || !authUser.user) {
    // This could happen if user deleted from auth but not profile, or vice versa
    console.error('[admin-users] EditUserPage auth error:', authError?.message)
    notFound()
  }

  // 3. Fetch departments
  const { data: departments } = await supabase
    .from('departments')
    .select('id, name')
    .order('name')

  const initialData = {
    user_id: profile.id,
    full_name: profile.full_name,
    email: authUser.user.email || '',
    role: profile.role as 'admin' | 'atendente' | 'solicitante',
    department_id: profile.department_id,
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/admin/users">Usuários</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Editar Usuário</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Editar Usuário</h1>
        <p className="text-muted-foreground">
          Atualize as informações de {profile.full_name}.
        </p>
      </div>

      <UserForm 
        initialData={initialData} 
        departments={departments || []} 
      />
    </div>
  )
}
