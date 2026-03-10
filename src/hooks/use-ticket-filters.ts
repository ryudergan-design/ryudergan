'use client'

/**
 * Hook for reading/writing ticket filter state from URL search params.
 *
 * URL search params are the single source of truth for filter state.
 * Each filter change pushes a new URL (no scroll) via Next.js router.
 */

import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import { useCallback, useMemo } from 'react'
import {
  parseFiltersFromParams,
  serializeFiltersToParams,
  type ViewFilter,
} from '@/types/views'

export interface UseTicketFiltersReturn {
  /** Current filter state parsed from URL */
  filters: ViewFilter
  /** Set a single filter key to new values */
  setFilter: <K extends keyof ViewFilter>(key: K, value: ViewFilter[K]) => void
  /** Clear all filters from URL */
  clearFilters: () => void
  /** Whether any filter is currently active */
  hasActiveFilters: boolean
  /** Total count of selected filter values across all filters */
  activeFilterCount: number
}

export function useTicketFilters(): UseTicketFiltersReturn {
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const filters = useMemo(
    () => parseFiltersFromParams(searchParams),
    [searchParams]
  )

  const setFilter = useCallback(
    <K extends keyof ViewFilter>(key: K, value: ViewFilter[K]) => {
      const updated = { ...filters, [key]: value }

      // Remove empty values
      if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
        delete updated[key]
      }

      const params = serializeFiltersToParams(updated)
      const qs = params.toString()
      router.push(`${pathname}${qs ? `?${qs}` : ''}`, { scroll: false })
    },
    [filters, router, pathname]
  )

  const clearFilters = useCallback(() => {
    router.push(pathname, { scroll: false })
  }, [router, pathname])

  const hasActiveFilters = useMemo(() => {
    const f = filters
    return !!(
      (f.status && f.status.length > 0) ||
      (f.priority && f.priority.length > 0) ||
      (f.assignedTo && f.assignedTo.length > 0) ||
      f.dateFrom ||
      f.dateTo ||
      f.search
    )
  }, [filters])

  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.status) count += filters.status.length
    if (filters.priority) count += filters.priority.length
    if (filters.assignedTo) count += filters.assignedTo.length
    if (filters.dateFrom) count += 1
    if (filters.dateTo) count += 1
    if (filters.search) count += 1
    return count
  }, [filters])

  return {
    filters,
    setFilter,
    clearFilters,
    hasActiveFilters,
    activeFilterCount,
  }
}
