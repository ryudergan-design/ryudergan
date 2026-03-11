import { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { UsersTableClient } from '@/components/admin/users-table-client'
import { listUsers } from '@/lib/actions/admin-users'

export const metadata: Metadata = {
  title: 'Usuários | Admin',
  description: 'Gerencie os usuários da sua organização',
}

export default async function UsersPage() {
  const result = await listUsers()
  const users = result?.data || []

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Usuários</h1>
          <p className="text-muted-foreground">
            Gerencie o acesso, funções e departamentos dos membros da sua equipe.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/users/new">
            <Plus className="mr-2 h-4 w-4" />
            Novo Usuário
          </Link>
        </Button>
      </div>

      <UsersTableClient data={users} />
    </div>
  )
}
