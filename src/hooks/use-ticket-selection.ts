"use client"

import { useState, useCallback, useMemo, useEffect, useRef } from "react"

export interface UseTicketSelectionReturn {
  /** Set of selected ticket IDs */
  selected: Set<string>
  /** Whether user wants ALL tickets in the view (not just page) */
  selectAllInView: boolean
  /** Toggle a single ticket */
  toggle: (id: string) => void
  /** Toggle all visible (page) tickets */
  togglePage: () => void
  /** Clear all selections */
  clear: () => void
  /** Set selectAllInView flag */
  setSelectAllInView: (v: boolean) => void
  /** Whether all visible IDs are currently selected */
  isAllPageSelected: boolean
  /** Number of selected tickets */
  selectedCount: number
  /** Whether any ticket is selected */
  hasSelection: boolean
}

export function useTicketSelection(
  visibleIds: string[]
): UseTicketSelectionReturn {
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [selectAllInView, setSelectAllInView] = useState(false)

  // Track visibleIds changes to clear selection
  const prevIdsRef = useRef<string>("")

  useEffect(() => {
    const idsKey = visibleIds.join(",")
    if (prevIdsRef.current && prevIdsRef.current !== idsKey) {
      setSelected(new Set())
      setSelectAllInView(false)
    }
    prevIdsRef.current = idsKey
  }, [visibleIds])

  const toggle = useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
    setSelectAllInView(false)
  }, [])

  const togglePage = useCallback(() => {
    setSelected((prev) => {
      const allSelected = visibleIds.every((id) => prev.has(id))
      if (allSelected) {
        // Deselect all
        return new Set()
      }
      // Select all visible
      return new Set(visibleIds)
    })
    setSelectAllInView(false)
  }, [visibleIds])

  const clear = useCallback(() => {
    setSelected(new Set())
    setSelectAllInView(false)
  }, [])

  const isAllPageSelected = useMemo(
    () => visibleIds.length > 0 && visibleIds.every((id) => selected.has(id)),
    [visibleIds, selected]
  )

  const selectedCount = selected.size
  const hasSelection = selectedCount > 0

  return {
    selected,
    selectAllInView,
    toggle,
    togglePage,
    clear,
    setSelectAllInView,
    isAllPageSelected,
    selectedCount,
    hasSelection,
  }
}
