import * as React from "react"

import { cn } from "@/lib/utils"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[60px] w-full rounded-md border border-[rgba(200,205,214,0.11)] bg-surface-input px-3 py-2 text-base text-metal-silverSoft shadow-sm transition-all duration-base placeholder:text-metal-silverDim/50 focus-visible:outline-none focus:border-[rgba(200,205,214,0.22)] focus:shadow-focus focus:bg-surface-overlay disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }
