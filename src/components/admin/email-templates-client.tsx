'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { upsertEmailTemplate } from '@/lib/actions/admin-email-templates'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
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
import { Textarea } from '@/components/ui/textarea'
import { Loader2 } from 'lucide-react'

const emailTemplateSchema = z.object({
  subject: z.string().min(1, 'Assunto é obrigatório').max(200),
  body: z.string().min(1, 'Corpo é obrigatório').max(5000),
})

type EmailTemplateFormValues = z.infer<typeof emailTemplateSchema>

interface Template {
  id: string
  event_type: string
  subject: string
  body: string
}

interface EmailTemplatesClientProps {
  templates: Template[]
}

const EVENT_TYPES = [
  { id: 'ticket_created', label: 'Ticket Criado' },
  { id: 'ticket_assigned', label: 'Ticket Atribuído' },
  { id: 'ticket_replied', label: 'Nova Resposta' },
  { id: 'ticket_resolved', label: 'Ticket Resolvido' },
] as const

export function EmailTemplatesClient({ templates }: EmailTemplatesClientProps) {
  return (
    <Accordion type="single" collapsible className="w-full space-y-4">
      {EVENT_TYPES.map((eventType) => (
        <TemplateSection
          key={eventType.id}
          eventType={eventType.id as any}
          label={eventType.label}
          initialData={templates.find((t) => t.event_type === eventType.id)}
        />
      ))}
    </Accordion>
  )
}

function TemplateSection({
  eventType,
  label,
  initialData,
}: {
  eventType: 'ticket_created' | 'ticket_assigned' | 'ticket_replied' | 'ticket_resolved'
  label: string
  initialData?: Template
}) {
  const [isPending, setIsPending] = useState(false)

  const form = useForm<EmailTemplateFormValues>({
    resolver: zodResolver(emailTemplateSchema),
    defaultValues: {
      subject: initialData?.subject || '',
      body: initialData?.body || '',
    },
  })

  async function onSubmit(values: EmailTemplateFormValues) {
    setIsPending(true)
    try {
      const result = await upsertEmailTemplate({
        event_type: eventType,
        ...values,
      })

      if (result?.data?.success) {
        toast.success(`Template "${label}" atualizado com sucesso`)
      } else {
        toast.error(result?.serverError || 'Erro ao atualizar template')
      }
    } catch (error) {
      toast.error('Ocorreu um erro inesperado')
    } finally {
      setIsPending(false)
    }
  }

  return (
    <AccordionItem value={eventType} className="border rounded-lg px-4">
      <AccordionTrigger className="hover:no-underline font-semibold">
        {label}
      </AccordionTrigger>
      <AccordionContent className="pt-4 pb-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assunto</FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Novo ticket criado: {{ticket_title}}" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="body"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Corpo do E-mail</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={8}
                      placeholder="Escreva o conteúdo do e-mail..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Variáveis disponíveis: {'{{ticket_title}}'}, {'{{ticket_id}}'}, {'{{requester_name}}'}, {'{{agent_name}}'}, {'{{ticket_url}}'}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex justify-end">
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar
              </Button>
            </div>
          </form>
        </Form>
      </AccordionContent>
    </AccordionItem>
  )
}
