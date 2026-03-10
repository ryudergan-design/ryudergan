import * as React from "react"

import { cn } from "@/lib/utils"

interface CodeTagProps {
  children: React.ReactNode
  className?: string
}

function CodeTag({ children, className }: CodeTagProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-sm bg-surface-raise border border-[rgba(200,205,214,0.11)] px-1.5 py-0.5 font-mono text-[11px] text-metal-silver",
        className
      )}
    >
      {children}
    </span>
  )
}

export { CodeTag }
export type { CodeTagProps }
