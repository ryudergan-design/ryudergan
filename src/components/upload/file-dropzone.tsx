'use client'

import { useCallback, useState, type ReactNode } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload } from 'lucide-react'
import { cn } from '@/lib/utils'

const ACCEPTED_MIME_TYPES: Record<string, string[]> = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/gif': ['.gif'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg'],
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'text/plain': ['.txt'],
  'text/csv': ['.csv'],
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

interface FileDropzoneProps {
  onFilesAccepted: (files: File[]) => void
  children: ReactNode
  disabled?: boolean
}

export function FileDropzone({
  onFilesAccepted,
  children,
  disabled = false,
}: FileDropzoneProps) {
  const [isDragOver, setIsDragOver] = useState(false)

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setIsDragOver(false)
      if (acceptedFiles.length > 0) {
        onFilesAccepted(acceptedFiles)
      }
    },
    [onFilesAccepted]
  )

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    onDragEnter: () => setIsDragOver(true),
    onDragLeave: () => setIsDragOver(false),
    accept: ACCEPTED_MIME_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: true,
    noClick: true,
    noKeyboard: true,
    disabled,
  })

  return (
    <div {...getRootProps()} className="relative">
      <input {...getInputProps()} />
      {children}

      {/* Drag overlay */}
      {isDragOver && (
        <div
          className={cn(
            'absolute inset-0 z-50 flex flex-col items-center justify-center',
            'rounded-md border-2 border-dashed border-blue-500',
            'bg-blue-50/90 dark:bg-blue-950/90',
            'backdrop-blur-sm'
          )}
        >
          <Upload className="h-8 w-8 text-blue-500 mb-2" />
          <p className="text-sm font-medium text-blue-700 dark:text-blue-300">
            Solte os arquivos aqui
          </p>
          <p className="text-xs text-blue-500 mt-1">
            Imagens, PDF, Word, Excel (max 10MB)
          </p>
        </div>
      )}
    </div>
  )
}
