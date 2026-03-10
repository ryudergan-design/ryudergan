"use client"

import { useState, useRef, useEffect } from "react"
import { MoreHorizontal, Pencil, Filter, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { renameView, deleteView } from "@/lib/actions/saved-views"
import type { SavedView } from "@/types/views"

interface ViewContextMenuProps {
  view: SavedView
  onRenamed: () => void
  onDeleted: () => void
  onEditFilters?: () => void
  /** Controls inline rename mode from parent */
  isRenaming?: boolean
  onRenameStart?: () => void
  onRenameEnd?: () => void
}

export function ViewContextMenu({
  view,
  onRenamed,
  onDeleted,
  onEditFilters,
  isRenaming: externalIsRenaming,
  onRenameStart,
  onRenameEnd,
}: ViewContextMenuProps) {
  const [internalIsRenaming, setInternalIsRenaming] = useState(false)
  const isRenaming = externalIsRenaming ?? internalIsRenaming
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [newName, setNewName] = useState(view.name)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isRenaming) {
      setNewName(view.name)
      setTimeout(() => inputRef.current?.select(), 50)
    }
  }, [isRenaming, view.name])

  const handleRename = async () => {
    const trimmed = newName.trim()
    if (!trimmed || trimmed === view.name) {
      onRenameEnd?.()
      setInternalIsRenaming(false)
      return
    }
    try {
      const result = await renameView({ id: view.id, name: trimmed })
      if (result?.serverError) {
        toast.error(result.serverError)
        return
      }
      toast.success("View renomeada")
      onRenamed()
    } catch {
      toast.error("Erro ao renomear view")
    } finally {
      onRenameEnd?.()
      setInternalIsRenaming(false)
    }
  }

  const handleDelete = async () => {
    try {
      const result = await deleteView({ id: view.id })
      if (result?.serverError) {
        toast.error(result.serverError)
        return
      }
      toast.success("View excluida")
      onDeleted()
    } catch {
      toast.error("Erro ao excluir view")
    } finally {
      setShowDeleteDialog(false)
    }
  }

  if (isRenaming) {
    return (
      <Input
        ref={inputRef}
        value={newName}
        onChange={(e) => setNewName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") handleRename()
          if (e.key === "Escape") {
            onRenameEnd?.()
            setInternalIsRenaming(false)
          }
        }}
        onBlur={handleRename}
        className="h-6 text-xs px-1"
        maxLength={100}
      />
    )
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem
            onClick={() => {
              onRenameStart?.()
              setInternalIsRenaming(true)
            }}
          >
            <Pencil className="mr-2 h-3.5 w-3.5" />
            Renomear
          </DropdownMenuItem>
          {onEditFilters && (
            <DropdownMenuItem onClick={onEditFilters}>
              <Filter className="mr-2 h-3.5 w-3.5" />
              Editar filtros
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            onClick={() => setShowDeleteDialog(true)}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="mr-2 h-3.5 w-3.5" />
            Excluir
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir view &quot;{view.name}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acao nao pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
