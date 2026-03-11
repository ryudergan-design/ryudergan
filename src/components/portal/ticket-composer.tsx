'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/hooks/use-toast'
import { FileUpload } from '@/components/portal/file-upload'
import { TicketStatus } from '@/types/tickets'
import { addReply } from '@/lib/actions/portal/comments'
import { createClient } from '@/lib/supabase/client'

const composerSchema = z.object({
  content: z.string().min(1, 'A resposta não pode estar vazia').max(5000, 'A resposta é muito longa'),
})

type ComposerValues = z.infer<typeof composerSchema>

interface TicketComposerProps {
  ticketId: string
  ticketStatus: TicketStatus
}

export function TicketComposer({ ticketId, ticketStatus }: TicketComposerProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [files, setFiles] = useState<File[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [key, setKey] = useState(0) // Used to reset FileUpload component

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ComposerValues>({
    resolver: zodResolver(composerSchema),
    defaultValues: {
      content: '',
    }
  })

  if (ticketStatus === 'closed') {
    return (
      <div className="rounded-lg border bg-muted/50 p-6 text-center">
        <p className="text-sm text-muted-foreground">Este chamado foi encerrado e não aceita novas respostas.</p>
      </div>
    )
  }

  const uploadFiles = async (files: File[]) => {
    if (files.length === 0) return []
    
    setIsUploading(true)
    const supabase = createClient()
    const paths: string[] = []

    try {
      for (const file of files) {
        const fileExt = file.name.split('.').pop()
        const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`
        const path = `${ticketId}/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('attachments')
          .upload(path, file)

        if (uploadError) throw uploadError
        paths.push(path)
      }
      return paths
    } catch (error) {
      console.error('Error uploading files:', error)
      toast({
        title: 'Erro no upload',
        description: 'Não foi possível enviar um ou mais arquivos.',
        variant: 'destructive',
      })
      return []
    } finally {
      setIsUploading(false)
    }
  }

  const onSubmit = async (values: ComposerValues) => {
    startTransition(async () => {
      let attachment_paths: string[] = []
      
      if (files.length > 0) {
        attachment_paths = await uploadFiles(files)
        if (attachment_paths.length === 0 && files.length > 0) {
          return // Upload failed and toast already shown
        }
      }

      const result = await addReply({
        ticket_id: ticketId,
        content: values.content,
        attachment_paths,
      })

      if (result.error) {
        toast({
          title: 'Erro ao enviar resposta',
          description: result.error,
          variant: 'destructive',
        })
      } else {
        toast({
          title: 'Resposta enviada!',
          description: 'Sua mensagem foi adicionada ao chamado.',
        })
        reset()
        setFiles([])
        setKey(prev => prev + 1) // Reset FileUpload
        router.refresh()
      }
    })
  }

  return (
    <div className="space-y-4 pt-4">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-2">
          <Textarea
            placeholder="Escreva sua resposta..."
            className="min-h-[120px] resize-none"
            {...register('content')}
          />
          {errors.content && (
            <p className="text-xs text-destructive">{errors.content.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1">
            <FileUpload 
              key={key}
              onFilesChange={setFiles} 
              maxFiles={5} 
            />
          </div>
          <Button 
            type="submit" 
            disabled={isPending || isUploading}
            className="sm:w-32"
          >
            {isPending || isUploading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Enviando
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Send className="h-4 w-4" />
                Enviar
              </span>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}
