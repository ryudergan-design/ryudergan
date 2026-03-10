'use client'

import { useEffect, useState } from 'react'
import type { Editor } from '@tiptap/react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from '@/components/ui/command'
import { Button } from '@/components/ui/button'
import { FileText } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface Template {
  id: string
  name: string
  content: string
}

interface TemplatePickerProps {
  editor: Editor | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function TemplatePicker({ editor, open, onOpenChange }: TemplatePickerProps) {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return

    async function fetchTemplates() {
      setLoading(true)
      try {
        const supabase = createClient()
        const { data } = await supabase
          .from('response_templates')
          .select('id, name, content')
          .order('name')

        if (data) {
          setTemplates(data)
        }
      } catch (err) {
        console.error('Error fetching templates:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchTemplates()
  }, [open])

  function handleSelect(template: Template) {
    if (editor) {
      editor.chain().focus().insertContent(template.content).run()
    }
    onOpenChange(false)
  }

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          title="Inserir template"
        >
          <FileText className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0" align="start">
        <Command>
          <CommandInput placeholder="Buscar template..." />
          <CommandList>
            <CommandEmpty>
              {loading ? 'Carregando...' : 'Nenhum template disponivel'}
            </CommandEmpty>
            <CommandGroup>
              {templates.map((t) => (
                <CommandItem
                  key={t.id}
                  onSelect={() => handleSelect(t)}
                  className="flex flex-col items-start gap-1"
                >
                  <span className="font-medium text-sm">{t.name}</span>
                  <span className="text-xs text-muted-foreground line-clamp-1">
                    {t.content.replace(/<[^>]*>/g, '').slice(0, 80)}
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
