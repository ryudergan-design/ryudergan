import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-9 w-full rounded-md border border-[rgba(200,205,214,0.11)] bg-surface-input px-3 py-1 text-base text-metal-silverSoft shadow-sm transition-all duration-base file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-metal-silverSoft placeholder:text-metal-silverDim/50 focus-visible:outline-none focus:border-teal-border focus:shadow-focus focus:bg-surface-overlay disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
