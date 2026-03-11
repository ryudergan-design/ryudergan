'use client'

import { useEffect, useState, useTransition } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { TICKET_PRIORITIES, TICKET_CATEGORIES } from '@/types/tickets'
import { createClient } from '@/lib/supabase/client'
import { createTicket } from '@/lib/actions/ticket-actions'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'

const formSchema = z.object({
  title: z.string().min(1, 'Titulo e obrigatorio').max(200, 'Maximo de 200 caracteres'),
  description: z.string(),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  category_id: z.string().uuid().optional().or(z.literal('')),
})

type FormValues = z.infer<typeof formSchema>

interface CreateTicketModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (ticketId: string) => void
}

interface CategoryOption {
  id: string
  name: string
}

export function CreateTicketModal({
  open,
  onOpenChange,
  onCreated,
}: CreateTicketModalProps) {
  const [mounted, setMounted] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [categories, setCategories] = useState<CategoryOption[]>([])

  useEffect(() => {
    setMounted(true)
  }, [])

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      priority: 'medium',
      category_id: '',
    },
  })

  // Load categories
  useEffect(() => {
    if (!open) return
    async function load() {
      const supabase = createClient()
      
      const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .order('name')

      if (error) {
        console.error('[CreateTicketModal] Error loading categories:', error.message)
        return
      }

      if (data) setCategories(data)
    }
    load()
  }, [open])

  // Reset form when opening
  useEffect(() => {
    if (open) {
      form.reset({
        title: '',
        description: '',
        priority: 'medium',
        category_id: '',
      })
    }
  }, [open, form])

  function onSubmit(values: FormValues) {
    startTransition(async () => {
      const result = await createTicket({
        title: values.title,
        description: values.description,
        priority: values.priority,
        category_id: values.category_id && values.category_id !== '' ? values.category_id : undefined,
      })

      if (result?.serverError) {
        toast.error(result.serverError)
        return
      }

      if (result?.data?.id) {
        toast.success('Ticket criado com sucesso')
        onCreated(result.data.id)
      }
    })
  }

  if (!mounted) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Novo Ticket</DialogTitle>
          <DialogDescription>
            Preencha os dados para criar um novo ticket de atendimento.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Titulo *</Label>
            <Input
              id="title"
              placeholder="Descreva o problema em poucas palavras"
              {...form.register('title')}
              disabled={isPending}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-destructive">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descricao</Label>
            <Textarea
              id="description"
              placeholder="Detalhes adicionais sobre o problema..."
              rows={4}
              {...form.register('description')}
              disabled={isPending}
            />
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label>Prioridade</Label>
            <Controller
              control={form.control}
              name="priority"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isPending}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TICKET_PRIORITIES.map((p) => (
                      <SelectItem key={p.value} value={p.value}>
                        <span className="flex items-center gap-2">
                          <span className={cn('h-2 w-2 rounded-full', p.color)} />
                          {p.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Controller
              control={form.control}
              name="category_id"
              render={({ field }) => (
                <Select
                  value={field.value ?? ''}
                  onValueChange={field.onChange}
                  disabled={isPending}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecionar categoria (opcional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">Nenhuma</SelectItem>
                    {/* Database categories */}
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                    {/* Fallback/Hardcoded categories (only if not in database list) */}
                    {categories.length === 0 && TICKET_CATEGORIES.map((c) => (
                      <SelectItem key={c.name} value={c.name}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Criar Ticket
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
