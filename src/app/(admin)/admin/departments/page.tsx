import { createClient } from '@/lib/supabase/server'
import { DepartmentsCategoriesClient } from '@/components/admin/departments-categories-client'
import { redirect } from 'next/navigation'

export const metadata = {
  title: 'Departamentos e Categorias | i9 Desk Admin',
}

export default async function DepartmentsPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: departments, error: deptsError } = await supabase
    .from('departments')
    .select('*')
    .order('name')

  const { data: categories, error: catsError } = await supabase
    .from('categories')
    .select('*, departments(name)')
    .order('name')

  if (deptsError || catsError) {
    console.error('Error fetching departments/categories:', deptsError || catsError)
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Departamentos & Categorias</h2>
      </div>
      <DepartmentsCategoriesClient 
        initialDepartments={departments || []} 
        initialCategories={categories || []} 
      />
    </div>
  )
}
