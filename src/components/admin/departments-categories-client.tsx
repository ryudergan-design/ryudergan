'use client'

import { useState } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { 
  departmentSchema, 
  categorySchema, 
  DepartmentFormData, 
  CategoryFormData 
} from '@/lib/schemas/admin'
import { 
  createDepartment, 
  updateDepartment, 
  deleteDepartment 
} from '@/lib/actions/admin-departments'
import { 
  createCategory, 
  updateCategory, 
  deleteCategory 
} from '@/lib/actions/admin-categories'
import { toast } from 'sonner'
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface DepartmentsCategoriesClientProps {
  initialDepartments: any[]
  initialCategories: any[]
}

export function DepartmentsCategoriesClient({
  initialDepartments,
  initialCategories,
}: DepartmentsCategoriesClientProps) {
  const [activeTab, setActiveTab] = useState('departments')
  
  // Department Dialog
  const [isDeptDialogOpen, setIsDeptDialogOpen] = useState(false)
  const [editingDept, setEditingDept] = useState<any>(null)
  
  // Category Dialog
  const [isCatDialogOpen, setIsCatDialogOpen] = useState(false)
  const [editingCat, setEditingCat] = useState<any>(null)
  
  // Delete Dialog
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [deleteType, setDeleteType] = useState<'dept' | 'cat' | null>(null)

  const deptForm = useForm<DepartmentFormData>({
    resolver: zodResolver(departmentSchema),
    defaultValues: {
      name: '',
      description: '',
      color: '#000000',
    },
  })

  const catForm = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      description: '',
      department_id: '',
      color: '#000000',
    },
  })

  const onDeptSubmit = async (data: DepartmentFormData) => {
    try {
      let result
      if (editingDept) {
        result = await updateDepartment({ id: editingDept.id, ...data })
      } else {
        result = await createDepartment(data)
      }

      if (result?.serverError) throw new Error(result.serverError)
      
      toast.success(editingDept ? 'Departamento atualizado' : 'Departamento criado')
      setIsDeptDialogOpen(false)
      setEditingDept(null)
      deptForm.reset()
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar departamento')
    }
  }

  const onCatSubmit = async (data: CategoryFormData) => {
    try {
      let result
      if (editingCat) {
        result = await updateCategory({ id: editingCat.id, ...data })
      } else {
        result = await createCategory(data)
      }

      if (result?.serverError) throw new Error(result.serverError)
      
      toast.success(editingCat ? 'Categoria atualizada' : 'Categoria criada')
      setIsCatDialogOpen(false)
      setEditingCat(null)
      catForm.reset()
    } catch (error: any) {
      toast.error(error.message || 'Erro ao salvar categoria')
    }
  }

  const openEditDept = (dept: any) => {
    setEditingDept(dept)
    deptForm.reset({
      name: dept.name,
      description: dept.description || '',
      color: dept.color || '#000000',
    })
    setIsDeptDialogOpen(true)
  }

  const openEditCat = (cat: any) => {
    setEditingCat(cat)
    catForm.reset({
      name: cat.name,
      description: cat.description || '',
      department_id: cat.department_id || '',
      color: cat.color || '#000000',
    })
    setIsCatDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deleteId || !deleteType) return

    try {
      let result
      if (deleteType === 'dept') {
        result = await deleteDepartment({ id: deleteId })
      } else {
        result = await deleteCategory({ id: deleteId })
      }

      if (result?.serverError) throw new Error(result.serverError)
      
      toast.success(deleteType === 'dept' ? 'Departamento excluído' : 'Categoria excluída')
      setDeleteId(null)
      setDeleteType(null)
    } catch (error: any) {
      toast.error(error.message || 'Erro ao excluir item')
    }
  }

  return (
    <div className="space-y-4">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="departments">Departamentos</TabsTrigger>
            <TabsTrigger value="categories">Categorias</TabsTrigger>
          </TabsList>
          
          <Button onClick={() => {
            if (activeTab === 'departments') {
              setEditingDept(null)
              deptForm.reset({ name: '', description: '', color: '#000000' })
              setIsDeptDialogOpen(true)
            } else {
              setEditingCat(null)
              catForm.reset({ name: '', description: '', department_id: '', color: '#000000' })
              setIsCatDialogOpen(true)
            }
          }}>
            <Plus className="mr-2 h-4 w-4" />
            {activeTab === 'departments' ? 'Novo Departamento' : 'Nova Categoria'}
          </Button>
        </div>

        <TabsContent value="departments" className="space-y-4 border rounded-md p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Cor</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {initialDepartments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4">
                    Nenhum departamento encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                initialDepartments.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell className="font-medium">{dept.name}</TableCell>
                    <TableCell>{dept.description}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-4 h-4 rounded-full border" 
                          style={{ backgroundColor: dept.color || '#000000' }} 
                        />
                        <span className="text-xs font-mono">{dept.color}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditDept(dept)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => {
                          setDeleteId(dept.id)
                          setDeleteType('dept')
                        }}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4 border rounded-md p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {initialCategories.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-4">
                    Nenhuma categoria encontrada.
                  </TableCell>
                </TableRow>
              ) : (
                initialCategories.map((cat) => (
                  <TableRow key={cat.id}>
                    <TableCell className="font-medium">{cat.name}</TableCell>
                    <TableCell>{cat.departments?.name || 'Sem depto'}</TableCell>
                    <TableCell>{cat.description}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditCat(cat)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => {
                          setDeleteId(cat.id)
                          setDeleteType('cat')
                        }}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>

      {/* Dept Dialog */}
      <Dialog open={isDeptDialogOpen} onOpenChange={setIsDeptDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDept ? 'Editar Departamento' : 'Novo Departamento'}</DialogTitle>
          </DialogHeader>
          <Form {...deptForm}>
            <form onSubmit={deptForm.handleSubmit(onDeptSubmit)} className="space-y-4">
              <FormField
                control={deptForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Suporte Técnico" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={deptForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição (opcional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Descreva o departamento..." {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={deptForm.control}
                name="color"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cor</FormLabel>
                    <FormControl>
                      <div className="flex gap-2">
                        <Input type="color" className="w-12 h-10 p-1" {...field} value={field.value || '#000000'} />
                        <Input placeholder="#000000" {...field} value={field.value || '#000000'} />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">Salvar</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Cat Dialog */}
      <Dialog open={isCatDialogOpen} onOpenChange={setIsCatDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCat ? 'Editar Categoria' : 'Nova Categoria'}</DialogTitle>
          </DialogHeader>
          <Form {...catForm}>
            <form onSubmit={catForm.handleSubmit(onCatSubmit)} className="space-y-4">
              <FormField
                control={catForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Problema de Hardware" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={catForm.control}
                name="department_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Departamento</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || undefined} value={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um departamento" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {initialDepartments.map((dept) => (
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
              <FormField
                control={catForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição (opcional)</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Descreva a categoria..." {...field} value={field.value || ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">Salvar</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Alert Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => { setDeleteId(null); setDeleteType(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o item
              selecionado.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
