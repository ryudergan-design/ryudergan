'use client'

import { useState, useTransition, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { createTicket } from '@/lib/actions/portal/tickets'
import { useToast } from '@/hooks/use-toast'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { FileUpload } from './file-upload'
import { KbSuggestions } from './kb-suggestions'
import { Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface Category {
  id: string
  name: string
}

interface TicketFormProps {
  categories: Category[]
  tenantId: string
}

export function TicketForm({ categories, tenantId }: TicketFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()
  
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [files, setFiles] = useState<File[]>([])
  const [showKb, setShowKb] = useState(true)

  const supabase = createClient()

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!title || title.length < 3) {
      toast({
        title: 'Título inválido',
        description: 'O título deve ter pelo menos 3 caracteres.',
        variant: 'destructive',
      })
      return
    }

    if (!description || description.length < 10) {
      toast({
        title: 'Descrição inválida',
        description: 'A descrição deve ter pelo menos 10 caracteres.',
        variant: 'destructive',
      })
      return
    }

    startTransition(async () => {
      try {
        let attachmentPaths: string[] = []

        // 1. Upload files if any
        if (files.length > 0) {
          for (const file of files) {
            const fileExt = file.name.split('.').pop()
            const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`
            const filePath = `${tenantId}/${fileName}`

            const { error: uploadError } = await supabase.storage
              .from('attachments')
              .upload(filePath, file)

            if (uploadError) {
              console.error('Upload error:', uploadError)
              toast({
                title: 'Erro no upload',
                description: `Não foi possível enviar o arquivo ${file.name}.`,
                variant: 'destructive',
              })
              return
            }

            attachmentPaths.push(filePath)
          }
        }

        // 2. Call server action
        const formData = new FormData()
        formData.append('title', title)
        formData.append('description', description)
        if (categoryId) formData.append('category_id', categoryId)
        if (attachmentPaths.length > 0) {
          formData.append('attachment_paths', attachmentPaths.join(','))
        }

        const result = await createTicket(formData)

        if (result?.error) {
          toast({
            title: 'Erro ao criar chamado',
            description: result.error,
            variant: 'destructive',
          })
        } else {
          toast({
            title: 'Chamado criado!',
            description: 'Seu chamado foi enviado com sucesso.',
          })
          // The server action handles redirect, but just in case:
          // router.push('/portal/tickets')
        }
      } catch (error) {
        console.error('Submission error:', error)
        toast({
          title: 'Erro inesperado',
          description: 'Ocorreu um erro ao processar sua solicitação.',
          variant: 'destructive',
        })
      }
    })
  }

  const handleDismissKb = useCallback(() => setShowKb(false), [])

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-2xl">
      <div className="space-y-2 relative">
        <Label htmlFor="title">Assunto</Label>
        <Input
          id="title"
          placeholder="Resuma o seu problema ou solicitação"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value)
            setShowKb(true)
          }}
          required
          disabled={isPending}
        />
        {showKb && title.length >= 3 && (
          <KbSuggestions
            query={title}
            tenantId={tenantId}
            onDismiss={handleDismissKb}
          />
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Categoria (opcional)</Label>
        <Select
          onValueChange={setCategoryId}
          disabled={isPending}
        >
          <SelectTrigger id="category">
            <SelectValue placeholder="Selecione uma categoria" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descrição</Label>
        <Textarea
          id="description"
          placeholder="Detalhe o seu problema ou solicitação. O que está acontecendo? Quais passos você tomou?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          rows={8}
          disabled={isPending}
        />
      </div>

      <div className="space-y-2">
        <Label>Anexos</Label>
        <FileUpload onFilesChange={setFiles} />
      </div>

      <div className="flex items-center gap-4 pt-4">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Criar Chamado
        </Button>
        <Button
          type="button"
          variant="ghost"
          asChild
          disabled={isPending}
        >
          <Link href="/portal/tickets">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Link>
        </Button>
      </div>
    </form>
  )
}
