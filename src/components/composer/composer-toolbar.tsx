'use client'

import type { Editor } from '@tiptap/react'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import {
  Bold,
  Italic,
  Underline,
  Code,
  ImageIcon,
  Paperclip,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const ATTACHMENT_ACCEPT = [
  'image/*',
  'application/pdf',
  '.doc,.docx',
  '.xls,.xlsx',
  'text/plain',
  'text/csv',
].join(',')

interface ComposerToolbarProps {
  editor: Editor | null
  onTemplateTrigger?: () => void
  onFilesSelected?: (files: File[]) => void
}

export function ComposerToolbar({ editor, onTemplateTrigger, onFilesSelected }: ComposerToolbarProps) {
  const imageInputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!editor) return null

  const items = [
    {
      icon: Bold,
      label: 'Negrito',
      action: () => editor.chain().focus().toggleBold().run(),
      isActive: editor.isActive('bold'),
    },
    {
      icon: Italic,
      label: 'Italico',
      action: () => editor.chain().focus().toggleItalic().run(),
      isActive: editor.isActive('italic'),
    },
    {
      icon: Underline,
      label: 'Sublinhado',
      action: () => editor.chain().focus().toggleUnderline().run(),
      isActive: editor.isActive('underline'),
    },
    {
      icon: Code,
      label: 'Codigo',
      action: () => editor.chain().focus().toggleCode().run(),
      isActive: editor.isActive('code'),
    },
  ]

  function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files?.length || !onFilesSelected) return
    onFilesSelected(Array.from(files))
    // Reset input
    if (imageInputRef.current) imageInputRef.current.value = ''
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files?.length || !onFilesSelected) return
    onFilesSelected(Array.from(files))
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="flex items-center gap-0.5 border-b px-2 py-1">
      {items.map((item) => (
        <Button
          key={item.label}
          type="button"
          variant="ghost"
          size="sm"
          className={cn('h-8 w-8 p-0', item.isActive && 'bg-accent')}
          onClick={item.action}
          title={item.label}
        >
          <item.icon className="h-4 w-4" />
        </Button>
      ))}

      {/* Image upload */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={() => imageInputRef.current?.click()}
        title="Inserir imagem"
      >
        <ImageIcon className="h-4 w-4" />
      </Button>
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={handleImageSelect}
      />

      {/* File attachment */}
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={() => fileInputRef.current?.click()}
        title="Anexar arquivo"
      >
        <Paperclip className="h-4 w-4" />
      </Button>
      <input
        ref={fileInputRef}
        type="file"
        accept={ATTACHMENT_ACCEPT}
        multiple
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Template trigger */}
      {onTemplateTrigger && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 ml-auto"
          onClick={onTemplateTrigger}
          title="Templates"
        >
          <Code className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
