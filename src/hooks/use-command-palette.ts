"use client"

import { useState, useEffect, useCallback } from "react"

export function useCommandPalette() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault()
        setOpen((prev) => !prev)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [])

  const onOpenChange = useCallback((value: boolean) => {
    setOpen(value)
  }, [])

  return { open, setOpen: onOpenChange }
}
