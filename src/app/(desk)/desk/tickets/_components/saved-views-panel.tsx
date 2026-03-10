"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Plus, Bookmark } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { createClient } from "@/lib/supabase/client"
import { getCustomViewCounts } from "@/lib/queries/ticket-filters"
import { serializeFiltersToParams, parseFiltersFromParams } from "@/types/views"
import { ViewContextMenu } from "./view-context-menu"
import { SaveViewDialog } from "./save-view-dialog"
import { useTicketFilters } from "@/hooks/use-ticket-filters"
import type { SavedView, ViewFilter } from "@/types/views"
import { cn } from "@/lib/utils"

interface SavedViewsPanelProps {
  userId: string
}

function filtersMatch(a: ViewFilter, b: ViewFilter): boolean {
  const normalize = (f: ViewFilter) => {
    const params = serializeFiltersToParams(f)
    return params.toString()
  }
  return normalize(a) === normalize(b)
}

export function SavedViewsPanel({ userId }: SavedViewsPanelProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { filters: currentFilters, hasActiveFilters } = useTicketFilters()

  const [views, setViews] = useState<SavedView[]>([])
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [showSaveDialog, setShowSaveDialog] = useState(false)
  const [renamingViewId, setRenamingViewId] = useState<string | null>(null)

  const fetchViews = useCallback(async () => {
    try {
      const supabase = createClient()

      const { data, error } = await supabase
        .from("saved_views")
        .select("*")
        .eq("user_id", userId)
        .order("position", { ascending: true })
        .order("created_at", { ascending: true })

      if (error) {
        console.error("[SavedViewsPanel] fetch error:", error.message)
        return
      }

      const savedViews = (data ?? []) as SavedView[]
      setViews(savedViews)

      // Fetch counts
      if (savedViews.length > 0) {
        const viewCounts = await getCustomViewCounts(supabase, savedViews)
        setCounts(viewCounts)
      }
    } catch (err) {
      console.error("[SavedViewsPanel] error:", err)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    fetchViews()
  }, [fetchViews])

  const handleSelectView = (view: SavedView) => {
    const params = serializeFiltersToParams(view.filters)
    const qs = params.toString()
    router.push(`/desk/tickets${qs ? `?${qs}` : ""}`, { scroll: false })
  }

  const handleEditFilters = (view: SavedView) => {
    // Apply view's filters to URL, then user can modify and re-save
    handleSelectView(view)
  }

  return (
    <>
      <Separator className="my-2" />

      <div className="px-4 py-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Views Salvas
        </h3>
      </div>

      <div className="space-y-0.5 px-2">
        {loading ? (
          <div className="space-y-1 px-1">
            <Skeleton className="h-7 w-full rounded-md" />
            <Skeleton className="h-7 w-full rounded-md" />
          </div>
        ) : views.length === 0 ? (
          <p className="px-3 py-2 text-xs text-muted-foreground">
            Aplique filtros e salve como view
          </p>
        ) : (
          views.map((view) => {
            const isActive = filtersMatch(view.filters, currentFilters)
            const isCurrentlyRenaming = renamingViewId === view.id

            return (
              <div
                key={view.id}
                className={cn(
                  "group flex items-center gap-2 rounded-md px-3 py-1.5 text-sm transition-colors cursor-pointer",
                  isActive
                    ? "border-l-2 border-primary bg-accent text-accent-foreground font-semibold"
                    : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                )}
                onClick={() => {
                  if (!isCurrentlyRenaming) handleSelectView(view)
                }}
              >
                <Bookmark className="h-3.5 w-3.5 shrink-0" />

                {isCurrentlyRenaming ? (
                  <div className="flex-1" onClick={(e) => e.stopPropagation()}>
                    <ViewContextMenu
                      view={view}
                      isRenaming
                      onRenamed={() => {
                        setRenamingViewId(null)
                        fetchViews()
                      }}
                      onDeleted={() => {
                        setRenamingViewId(null)
                        fetchViews()
                      }}
                      onRenameEnd={() => setRenamingViewId(null)}
                    />
                  </div>
                ) : (
                  <>
                    <span className="flex-1 truncate text-left text-xs">
                      {view.name}
                    </span>
                    <Badge
                      variant="secondary"
                      className="text-[10px] px-1.5 py-0 h-4 shrink-0"
                    >
                      {counts[view.id] ?? 0}
                    </Badge>
                    <div onClick={(e) => e.stopPropagation()}>
                      <ViewContextMenu
                        view={view}
                        onRenamed={fetchViews}
                        onDeleted={fetchViews}
                        onEditFilters={() => handleEditFilters(view)}
                        onRenameStart={() => setRenamingViewId(view.id)}
                        onRenameEnd={() => setRenamingViewId(null)}
                      />
                    </div>
                  </>
                )}
              </div>
            )
          })
        )}
      </div>

      {hasActiveFilters && (
        <div className="px-2 pt-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowSaveDialog(true)}
            className="w-full justify-start gap-2 text-xs text-muted-foreground hover:text-foreground h-8"
          >
            <Plus className="h-3.5 w-3.5" />
            Salvar view atual
          </Button>
        </div>
      )}

      <SaveViewDialog
        open={showSaveDialog}
        onOpenChange={setShowSaveDialog}
        currentFilters={currentFilters}
        onSaved={fetchViews}
      />
    </>
  )
}
