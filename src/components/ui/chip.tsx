import * as React from "react"

import { cn } from "@/lib/utils"

interface ChipProps {
  color?: string
  label: string
  className?: string
}

function Chip({ color = "#C8CDD6", label, className }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-surface-raise border border-[rgba(200,205,214,0.11)] px-2.5 py-0.5 text-[9px] uppercase tracking-[0.06em] font-semibold text-metal-silverSoft",
        className
      )}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: color }}
      />
      {label}
    </span>
  )
}

export { Chip }
export type { ChipProps }
