'use client'

import { useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  File,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Download,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

interface AttachmentCardProps {
  path: string
}

const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp']

function getExtension(path: string): string {
  return path.split('.').pop()?.toLowerCase() ?? ''
}

function getFilename(path: string): string {
  return path.split('/').pop() ?? path
}

function getFileIcon(ext: string) {
  if (IMAGE_EXTENSIONS.includes(ext)) return ImageIcon
  if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) return FileText
  if (['xls', 'xlsx', 'csv'].includes(ext)) return FileSpreadsheet
  return File
}

export function AttachmentCard({ path }: AttachmentCardProps) {
  const ext = getExtension(path)
  const filename = getFilename(path)
  const isImage = IMAGE_EXTENSIONS.includes(ext)
  const Icon = getFileIcon(ext)

  const publicUrl = useMemo(() => {
    const supabase = createClient()
    const { data } = supabase.storage.from('attachments').getPublicUrl(path)
    return data.publicUrl
  }, [path])

  return (
    <div className="flex items-center gap-2 rounded-md border p-2 bg-muted/50 max-w-[240px]">
      {isImage ? (
        <img
          src={publicUrl}
          alt={filename}
          className="h-16 w-16 rounded object-cover flex-shrink-0"
        />
      ) : (
        <div className="flex h-10 w-10 items-center justify-center rounded bg-muted flex-shrink-0">
          <Icon className="h-5 w-5 text-muted-foreground" />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium truncate" title={filename}>
          {filename}
        </p>
      </div>

      <Button
        variant="ghost"
        size="sm"
        className="h-7 w-7 p-0 flex-shrink-0"
        asChild
      >
        <a href={publicUrl} download={filename} target="_blank" rel="noopener noreferrer">
          <Download className="h-3.5 w-3.5" />
        </a>
      </Button>
    </div>
  )
}
