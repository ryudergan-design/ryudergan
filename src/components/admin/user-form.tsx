'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAction } from 'next-safe-action/hooks'
import { Loader2, AlertCircle } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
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

import { 
  createUserSchema, 
  updateUserSchema, 
  type CreateUserFormData, 
  type UpdateUserFormData 
} from '@/lib/schemas/admin-users'
import { createUser, updateUser } from '@/lib/actions/admin-users'

interface Department {
  id: string
  name: string
}

interface UserFormProps {
  initialData?: {
    user_id: string
    full_name: string
    email: string
    role: 'admin' | 'atendente' | 'solicitante'
    department_id: string | null
  }
  departments: Department[]
}

export function UserForm({ initialData, departments }: UserFormProps) {
  const router = useRouter()
  const [showRoleConfirm, setShowRoleConfirm] = useState(false)
  const [pendingFormData, setPendingFormData] = useState<UpdateUserFormData | null>(null)

  const isEditMode = !!initialData

  const form = useForm<CreateUserFormData | UpdateUserFormData>({
    resolver: zodResolver(isEditMode ? updateUserSchema : createUserSchema),
    defaultValues: isEditMode 
      ? {
          user_id: initialData.user_id,
          full_name: initialData.full_name,
          role: initialData.role,
          department_id: initialData.department_id,
        }
      : {
          full_name: '',
          email: '',
          role: 'solicitante',
          department_id: null,
          creation_mode: 'invite',
          temp_password: '',
        },
  })

  const { execute: executeCreate, isPending: isCreating } = useAction(createUser, {
    onSuccess: (result) => {
      if (result.data?.success) {
        toast.success('Usuário criado com sucesso.')
        router.push('/admin/users')
        router.refresh()
      }
    },
    onError: (error) => {
      toast.error((error as any).serverError || 'Erro ao criar usuário.')
    }
  })

  const { execute: executeUpdate, isPending: isUpdating } = useAction(updateUser, {
    onSuccess: (result) => {
      if (result.data?.success) {
        toast.success('Usuário atualizado com sucesso.')
        router.push('/admin/users')
        router.refresh()
      }
    },
    onError: (error) => {
      toast.error((error as any).serverError || 'Erro ao atualizar usuário.')
    }
  })

  const onSubmit = (values: any) => {
    if (isEditMode) {
      // Check if role is changing
      if (values.role !== initialData.role) {
        setPendingFormData(values as UpdateUserFormData)
        setShowRoleConfirm(true)
      } else {
        executeUpdate(values as UpdateUserFormData)
      }
    } else {
      executeCreate(values as CreateUserFormData)
    }
  }

  const confirmRoleChange = () => {
    if (pendingFormData) {
      executeUpdate(pendingFormData)
      setShowRoleConfirm(false)
      setPendingFormData(null)
    }
  }

  const creationMode = form.watch('creation_mode' as any)
  const isPending = isCreating || isUpdating

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 max-w-2xl">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="full_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome Completo</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: João Silva" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="email@exemplo.com" 
                      {...field} 
                      disabled={isEditMode}
                    />
                  </FormControl>
                  {isEditMode && (
                    <FormDescription>
                      O email não pode ser alterado após a criação.
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Função</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma função" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="atendente">Atendente</SelectItem>
                      <SelectItem value="solicitante">Solicitante</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Define o nível de acesso do usuário no sistema.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="department_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Departamento</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    value={field.value || undefined}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Nenhum (Opcional)" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="null">Nenhum</SelectItem>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {!isEditMode && (
            <div className="space-y-4 rounded-lg border p-4 bg-muted/30">
              <FormField
                control={form.control}
                name="creation_mode"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel>Modo de Criação</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="flex flex-col space-y-1"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="invite" />
                          </FormControl>
                          <FormLabel className="font-normal cursor-pointer">
                            Enviar convite por email (Recomendado)
                          </FormLabel>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0">
                          <FormControl>
                            <RadioGroupItem value="direct" />
                          </FormControl>
                          <FormLabel className="font-normal cursor-pointer">
                            Criar com senha temporária
                          </FormLabel>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {creationMode === 'direct' && (
                <FormField
                  control={form.control}
                  name="temp_password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Senha Temporária</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormDescription>
                        Mínimo 8 caracteres. O usuário será solicitado a alterar no primeiro acesso.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => router.back()}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditMode ? 'Salvar Alterações' : 'Criar Usuário'}
            </Button>
          </div>
        </form>
      </Form>

      <AlertDialog open={showRoleConfirm} onOpenChange={setShowRoleConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center">
              <AlertCircle className="mr-2 h-5 w-5 text-amber-500" />
              Alterar Role do Usuário?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Você está alterando a função de <strong>{initialData?.full_name}</strong> de{' '}
              <span className="font-medium">{initialData?.role}</span> para{' '}
              <span className="font-medium">{pendingFormData?.role}</span>. Isso mudará suas permissões de acesso imediatamente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmRoleChange}>
              Confirmar Alteração
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
