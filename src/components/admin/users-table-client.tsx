'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { MoreHorizontal, Edit, Power, UserCheck, UserMinus, Shield, Headset, User } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'
import { useAction } from 'next-safe-action/hooks'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toggleUserActive } from '@/lib/actions/admin-users'

type UserListItem = {
  user_id: string
  full_name: string
  email: string
  role: string
  is_active: boolean
  department_id: string | null
  department_name: string | null
  last_sign_in_at: string | null
}

interface UsersTableClientProps {
  data: UserListItem[]
}

export function UsersTableClient({ data }: UsersTableClientProps) {
  const [users, setUsers] = useState(data)
  const [isPending, startTransition] = useTransition()
  const [userToToggle, setUserToToggle] = useState<UserListItem | null>(null)

  const { execute: executeToggle } = useAction(toggleUserActive, {
    onSuccess: (result) => {
      if (result.data?.success) {
        toast.success(`Usuário ${userToToggle?.is_active ? 'desativado' : 'ativado'} com sucesso.`)
      }
      setUserToToggle(null)
    },
    onError: (error) => {
      toast.error('Erro ao alterar status do usuário.')
      console.error(error)
      setUserToToggle(null)
    }
  })

  const handleToggleStatus = () => {
    if (!userToToggle) return

    const newIsActive = !userToToggle.is_active

    // Optimistic UI update
    setUsers(prev => prev.map(u => 
      u.user_id === userToToggle.user_id 
        ? { ...u, is_active: newIsActive } 
        : u
    ))

    executeToggle({ user_id: userToToggle.user_id, is_active: newIsActive })
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100"><Shield className="w-3 h-3 mr-1" /> Admin</Badge>
      case 'atendente':
        return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100"><Headset className="w-3 h-3 mr-1" /> Atendente</Badge>
      case 'solicitante':
        return <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-100"><User className="w-3 h-3 mr-1" /> Solicitante</Badge>
      default:
        return <Badge variant="outline">{role}</Badge>
    }
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Departamento</TableHead>
              <TableHead>Último Acesso</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  Nenhum usuário encontrado.
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.user_id}>
                  <TableCell className="font-medium">{user.full_name}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{getRoleBadge(user.role)}</TableCell>
                  <TableCell>
                    {user.is_active ? (
                      <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">Ativo</Badge>
                    ) : (
                      <Badge variant="destructive">Inativo</Badge>
                    )}
                  </TableCell>
                  <TableCell>{user.department_name || '-'}</TableCell>
                  <TableCell>
                    {user.last_sign_in_at 
                      ? format(new Date(user.last_sign_in_at), "dd/MM/yyyy HH:mm", { locale: ptBR })
                      : 'Nunca'}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem asChild>
                          <Link href={`/admin/users/${user.user_id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Editar
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className={user.is_active ? 'text-destructive' : 'text-emerald-600'}
                          onClick={() => setUserToToggle(user)}
                        >
                          <Power className="mr-2 h-4 w-4" />
                          {user.is_active ? 'Desativar' : 'Ativar'}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!userToToggle} onOpenChange={(open) => !open && setUserToToggle(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {userToToggle?.is_active ? 'Desativar usuário?' : 'Ativar usuário?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {userToToggle?.is_active 
                ? `Deseja desativar o usuário ${userToToggle.full_name}? Ele não poderá mais acessar o sistema.`
                : `Deseja reativar o usuário ${userToToggle?.full_name}? Ele voltará a ter acesso ao sistema.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={(e) => {
                e.preventDefault()
                handleToggleStatus()
              }}
              className={userToToggle?.is_active ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : ''}
              disabled={isPending}
            >
              {userToToggle?.is_active ? 'Desativar' : 'Ativar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
