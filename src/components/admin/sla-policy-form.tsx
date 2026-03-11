'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { createSlaPolicySchema, type CreateSlaPolicyInput } from '@/lib/schemas/admin-sla'
import { createSlaPolicy, updateSlaPolicy } from '@/lib/actions/admin-sla'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface SlaPolicyFormProps {
  initialData?: any
  id?: string
}

const priorities = [
  { key: 'urgent', label: 'Urgente' },
  { key: 'high', label: 'Alta' },
  { key: 'medium', label: 'Média' },
  { key: 'low', label: 'Baixa' },
] as const

export function SlaPolicyForm({ initialData, id }: SlaPolicyFormProps) {
  const router = useRouter()
  
  const defaultValues = initialData || {
    name: '',
    description: '',
    priority_times: {
      urgent: { response_minutes: 60, resolution_minutes: 240 },
      high: { response_minutes: 240, resolution_minutes: 480 },
      medium: { response_minutes: 480, resolution_minutes: 960 },
      low: { response_minutes: 960, resolution_minutes: 1920 },
    },
  }

  const form = useForm<CreateSlaPolicyInput>({
    resolver: zodResolver(createSlaPolicySchema),
    defaultValues,
  })

  const isLoading = form.formState.isSubmitting

  async function onSubmit(data: CreateSlaPolicyInput) {
    try {
      const result = id 
        ? await updateSlaPolicy({ ...data, id } as any)
        : await createSlaPolicy(data)
      
      if (result?.data?.success) {
        toast.success(id ? 'Política atualizada!' : 'Política criada!')
        router.push('/admin/sla')
        router.refresh()
      } else {
        toast.error('Erro ao salvar política.')
      }
    } catch (error) {
      toast.error('Ocorreu um erro inesperado.')
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid gap-6">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome da Política</FormLabel>
                <FormControl>
                  <Input placeholder="Ex: Padrão I9 Desk" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Descrição (Opcional)</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Descreva quando esta política deve ser aplicada..." 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[200px]">Prioridade</TableHead>
                <TableHead>Tempo de Resposta</TableHead>
                <TableHead>Tempo de Resolução</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {priorities.map((p) => (
                <TableRow key={p.key}>
                  <TableCell className="font-medium">{p.label}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col gap-1">
                        <Label className="text-[10px] uppercase text-muted-foreground">Horas</Label>
                        <Input
                          type="number"
                          className="w-20"
                          min={0}
                          value={Math.floor(form.watch(`priority_times.${p.key}.response_minutes`) / 60)}
                          onChange={(e) => {
                            const h = parseInt(e.target.value) || 0
                            const m = form.getValues(`priority_times.${p.key}.response_minutes`) % 60
                            form.setValue(`priority_times.${p.key}.response_minutes`, h * 60 + m)
                          }}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <Label className="text-[10px] uppercase text-muted-foreground">Minutos</Label>
                        <Input
                          type="number"
                          className="w-20"
                          min={0}
                          max={59}
                          value={form.watch(`priority_times.${p.key}.response_minutes`) % 60}
                          onChange={(e) => {
                            const m = parseInt(e.target.value) || 0
                            const h = Math.floor(form.getValues(`priority_times.${p.key}.response_minutes`) / 60)
                            form.setValue(`priority_times.${p.key}.response_minutes`, h * 60 + m)
                          }}
                        />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex flex-col gap-1">
                        <Label className="text-[10px] uppercase text-muted-foreground">Horas</Label>
                        <Input
                          type="number"
                          className="w-20"
                          min={0}
                          value={Math.floor(form.watch(`priority_times.${p.key}.resolution_minutes`) / 60)}
                          onChange={(e) => {
                            const h = parseInt(e.target.value) || 0
                            const m = form.getValues(`priority_times.${p.key}.resolution_minutes`) % 60
                            form.setValue(`priority_times.${p.key}.resolution_minutes`, h * 60 + m)
                          }}
                        />
                      </div>
                      <div className="flex flex-col gap-1">
                        <Label className="text-[10px] uppercase text-muted-foreground">Minutos</Label>
                        <Input
                          type="number"
                          className="w-20"
                          min={0}
                          max={59}
                          value={form.watch(`priority_times.${p.key}.resolution_minutes`) % 60}
                          onChange={(e) => {
                            const m = parseInt(e.target.value) || 0
                            const h = Math.floor(form.getValues(`priority_times.${p.key}.resolution_minutes`) / 60)
                            form.setValue(`priority_times.${p.key}.resolution_minutes`, h * 60 + m)
                          }}
                        />
                      </div>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/admin/sla')}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {id ? 'Atualizar Política' : 'Criar Política'}
          </Button>
        </div>
      </form>
    </Form>
  )
}
