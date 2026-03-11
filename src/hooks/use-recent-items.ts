"use client"

import { useSyncExternalStore, useCallback } from "react"
import type { RecentItem } from "@/types/search"

const STORAGE_KEY = "i9-recent-items"
const MAX_ITEMS = 10

let cachedItems: RecentItem[] = []
let lastRaw: string | null = null

function getSnapshot(): RecentItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    
    // If raw string is same as last time, return stable reference
    if (raw === lastRaw) {
      return cachedItems
    }
    
    lastRaw = raw
    if (!raw) {
      cachedItems = []
    } else {
      cachedItems = JSON.parse(raw) as RecentItem[]
    }
    return cachedItems
  } catch {
    cachedItems = []
    lastRaw = null
    return cachedItems
  }
}

function getServerSnapshot(): RecentItem[] {
  return []
}

function subscribe(callback: () => void): () => void {
  const handler = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      callback()
    }
  }
  // Listen for cross-tab and manual dispatch
  window.addEventListener("storage", handler)
  // Custom event for same-tab updates
  window.addEventListener("i9-recent-update" as any, callback)
  return () => {
    window.removeEventListener("storage", handler)
    window.removeEventListener("i9-recent-update" as any, callback)
  }
}

export function useRecentItems() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)

  const addRecent = useCallback(
    (item: Omit<RecentItem, "accessedAt">) => {
      const current = getSnapshot()
      const filtered = current.filter((r) => r.id !== item.id)
      const newItem: RecentItem = { ...item, accessedAt: Date.now() }
      const updated = [newItem, ...filtered].slice(0, MAX_ITEMS)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      // Dispatch custom event for same-tab sync
      window.dispatchEvent(new Event("i9-recent-update"))
    },
    []
  )

  return { items, addRecent }
}
