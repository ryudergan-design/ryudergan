'use client'

import { useState, useCallback, useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Underline from '@tiptap/extension-underline'
import TiptapImage from '@tiptap/extension-image'
import Placeholder from '@tiptap/extension-placeholder'
import { useDebouncedCallback } from 'use-debounce'
import { useAction } from 'next-safe-action/hooks'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Lock, Send, MessageSquarePlus, X, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

import { ComposerToolbar } from './composer-toolbar'
import { TemplatePicker } from './template-picker'
import { DraftIndicator } from './draft-indicator'
import { FileDropzone } from '@/components/upload/file-dropzone'
import { addComment } from '@/lib/actions/comment-actions'
import { uploadAttachment, getAttachmentUrl } from '@/lib/actions/upload-actions'
import type { AttachmentMeta } from '@/types/tickets'

interface ComposerProps {
  ticketId: string
  requesterEmail?: string | null
  onCommentAdded?: () => void
}

type ComposerMode = 'reply' | 'internal'

interface UploadingFile {
  id: string
  name: string
  progress: 'uploading' | 'done' | 'error'
}

export function Composer({ ticketId, requesterEmail, onCommentAdded }: ComposerProps) {
  const [mode, setMode] = useState<ComposerMode>('reply')
  const [draftSaved, setDraftSaved] = useState(false)
  const [templatePickerOpen, setTemplatePickerOpen] = useState(false)
  const [toField, setToField] = useState(requesterEmail ?? '')
  const [ccField, setCcField] = useState('')
  const [attachedFiles, setAttachedFiles] = useState<AttachmentMeta[]>([])
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([])

  const isInternal = mode === 'internal'

  // Restore draft from localStorage on mount
  const draftKey = `draft-${ticketId}-${mode}`
  const [initialContent, setInitialContent] = useState('')

  useEffect(() => {
    const saved = localStorage.getItem(`draft-${ticketId}-${mode}`)
    if (saved) {
      setInitialContent(saved)
    }
  }, [ticketId, mode])

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Underline,
      TiptapImage.configure({ inline: true }),
      Placeholder.configure({
        placeholder: isInternal
          ? 'Escreva uma nota interna...'
          : 'Escreva sua resposta...',
      }),
    ],
    content: initialContent,
    onUpdate: ({ editor: ed }) => {
      setDraftSaved(false)
      debouncedSaveDraft(ed.getHTML())
    },
    editorProps: {
      handleDrop: (view, event, _slice, moved) => {
        if (moved || !event.dataTransfer?.files?.length) return false
        const files = Array.from(event.dataTransfer.files)
        const imageFiles = files.filter((f) => f.type.startsWith('image/'))
        if (imageFiles.length > 0) {
          event.preventDefault()
          handleFiles(imageFiles)
          return true
        }
        return false
      },
      handlePaste: (view, event) => {
        const items = event.clipboardData?.items
        if (!items) return false
        const imageFiles: File[] = []
        for (let i = 0; i < items.length; i++) {
          if (items[i].type.startsWith('image/')) {
            const file = items[i].getAsFile()
            if (file) imageFiles.push(file)
          }
        }
        if (imageFiles.length > 0) {
          event.preventDefault()
          handleFiles(imageFiles)
          return true
        }
        return false
      },
    },
  }, [mode, initialContent])

  // Draft auto-save with 2s debounce
  const debouncedSaveDraft = useDebouncedCallback((html: string) => {
    if (html && html !== '<p></p>') {
      localStorage.setItem(draftKey, html)
      setDraftSaved(true)
    }
  }, 2000)

  // Handle file upload (shared between dropzone and toolbar)
  const handleFiles = useCallback(async (files: File[]) => {
    for (const file of files) {
      const uploadId = `${Date.now()}-${Math.random().toString(36).slice(2)}`

      setUploadingFiles((prev) => [
        ...prev,
        { id: uploadId, name: file.name, progress: 'uploading' },
      ])

      const formData = new FormData()
      formData.append('file', file)
      formData.append('ticketId', ticketId)

      const result = await uploadAttachment(formData)

      if (result.error || !result.data) {
        setUploadingFiles((prev) =>
          prev.map((f) =>
            f.id === uploadId ? { ...f, progress: 'error' as const } : f
          )
        )
        toast.error(result.error ?? 'Erro ao enviar arquivo')
        // Remove error indicator after 3s
        setTimeout(() => {
          setUploadingFiles((prev) => prev.filter((f) => f.id !== uploadId))
        }, 3000)
        continue
      }

      const meta = result.data

      // Remove from uploading list
      setUploadingFiles((prev) => prev.filter((f) => f.id !== uploadId))

      if (meta.is_image) {
        // Insert image inline in editor
        const url = await getAttachmentUrl(meta.path)
        if (url && editor) {
          editor.chain().focus().setImage({ src: url, alt: meta.filename }).run()
        }
      } else {
        // Add as attached file chip
        setAttachedFiles((prev) => [...prev, meta])
      }
    }
  }, [ticketId, editor])

  const removeAttachment = useCallback((path: string) => {
    setAttachedFiles((prev) => prev.filter((f) => f.path !== path))
  }, [])

  // Server action
  const { execute, isExecuting } = useAction(addComment, {
    onSuccess: () => {
      // Clear editor
      editor?.commands.clearContent()
      // Remove draft
      localStorage.removeItem(draftKey)
      setDraftSaved(false)
      // Clear attachments
      setAttachedFiles([])
      toast.success(isInternal ? 'Nota adicionada' : 'Resposta enviada')
      onCommentAdded?.()
    },
    onError: ({ error }) => {
      toast.error(error.serverError ?? 'Erro ao enviar comentario')
    },
  })

  const handleSubmit = useCallback(() => {
    if (!editor) return
    const html = editor.getHTML()
    if (!html || html === '<p></p>') {
      toast.warning('Escreva algo antes de enviar')
      return
    }

    execute({
      ticket_id: ticketId,
      content: html,
      is_internal: isInternal,
      attachment_paths: attachedFiles.map((f) => f.path),
    })
  }, [editor, ticketId, isInternal, execute, attachedFiles])

  const isUploading = uploadingFiles.some((f) => f.progress === 'uploading')

  return (
    <div
      className={cn(
        'border-t',
        isInternal && 'bg-amber-50 dark:bg-amber-950/20'
      )}
    >
      <Tabs
        value={mode}
        onValueChange={(v) => setMode(v as ComposerMode)}
        className="w-full"
      >
        <div className="flex items-center justify-between px-4 pt-2">
          <TabsList className="h-8">
            <TabsTrigger value="reply" className="text-xs px-3">
              Resposta
            </TabsTrigger>
            <TabsTrigger value="internal" className="text-xs px-3">
              <Lock className="h-3 w-3 mr-1" />
              Nota Interna
            </TabsTrigger>
          </TabsList>

          {isInternal && (
            <div className="flex items-center gap-1 text-xs text-amber-700 dark:text-amber-400">
              <Lock className="h-3 w-3" />
              Visivel apenas para atendentes
            </div>
          )}
        </div>

        <TabsContent value="reply" className="mt-0">
          {/* To/Cc fields */}
          <div className="space-y-1 px-4 py-2 border-b">
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground w-8">Para:</Label>
              <Input
                value={toField}
                onChange={(e) => setToField(e.target.value)}
                className="h-7 text-xs"
                placeholder="destinatario@email.com"
              />
            </div>
            <div className="flex items-center gap-2">
              <Label className="text-xs text-muted-foreground w-8">Cc:</Label>
              <Input
                value={ccField}
                onChange={(e) => setCcField(e.target.value)}
                className="h-7 text-xs"
                placeholder="copia@email.com"
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="internal" className="mt-0" />
      </Tabs>

      {/* Toolbar */}
      <div className="flex items-center">
        <ComposerToolbar
          editor={editor}
          onTemplateTrigger={() => setTemplatePickerOpen(true)}
          onFilesSelected={handleFiles}
        />
        <TemplatePicker
          editor={editor}
          open={templatePickerOpen}
          onOpenChange={setTemplatePickerOpen}
        />
      </div>

      {/* Editor area with dropzone */}
      <div className="px-4 py-2">
        {editor && (
          <FileDropzone onFilesAccepted={handleFiles} disabled={isUploading}>
            <div className="rounded-md border bg-background">
              <EditorContent editor={editor} className="prose prose-sm max-w-none min-h-[120px] px-3 py-2 [&_.ProseMirror]:outline-none [&_.ProseMirror]:min-h-[120px]" />
            </div>
          </FileDropzone>
        )}
      </div>

      {/* Uploading indicators */}
      {uploadingFiles.length > 0 && (
        <div className="px-4 space-y-1">
          {uploadingFiles.map((f) => (
            <div
              key={f.id}
              className={cn(
                'flex items-center gap-2 text-xs px-2 py-1 rounded',
                f.progress === 'uploading' && 'text-blue-600 bg-blue-50 dark:bg-blue-950/30',
                f.progress === 'error' && 'text-red-600 bg-red-50 dark:bg-red-950/30'
              )}
            >
              {f.progress === 'uploading' && (
                <Loader2 className="h-3 w-3 animate-spin" />
              )}
              <span className="truncate">{f.name}</span>
              {f.progress === 'error' && <span>- Erro</span>}
            </div>
          ))}
        </div>
      )}

      {/* Attached file chips (non-image files) */}
      {attachedFiles.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 py-1.5">
          {attachedFiles.map((file) => (
            <div
              key={file.path}
              className="flex items-center gap-1 text-xs bg-muted px-2 py-1 rounded-md"
            >
              <span className="truncate max-w-[150px]">{file.filename}</span>
              <span className="text-muted-foreground">
                ({(file.size / 1024).toFixed(0)}KB)
              </span>
              <button
                type="button"
                onClick={() => removeAttachment(file.path)}
                className="ml-0.5 text-muted-foreground hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Footer: draft indicator + submit button */}
      <div className="flex items-center justify-between px-4 pb-3">
        <DraftIndicator saved={draftSaved} />
        <Button
          size="sm"
          onClick={handleSubmit}
          disabled={isExecuting || isUploading}
          className={cn(
            'gap-1.5',
            isInternal && 'bg-amber-600 hover:bg-amber-700'
          )}
        >
          {isInternal ? (
            <>
              <MessageSquarePlus className="h-4 w-4" />
              Adicionar Nota
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Enviar Resposta
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
