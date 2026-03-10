import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-full uppercase tracking-[0.06em] text-[9px] font-semibold border px-2 py-0.5 transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "bg-surface-raise text-metal-silverSoft border-[rgba(200,205,214,0.11)]",
        secondary:
          "bg-surface-alt text-metal-silverDim border-transparent",
        destructive:
          "bg-semantic-negative/15 text-semantic-negative border-semantic-negative/20",
        outline:
          "text-metal-silverSoft border-[rgba(200,205,214,0.11)]",
        success:
          "bg-semantic-positive/15 text-semantic-positive border-semantic-positive/20",
        warning:
          "bg-semantic-warning/15 text-semantic-warning border-semantic-warning/20",
        info:
          "bg-semantic-info/15 text-semantic-info border-semantic-info/20",
        purple:
          "bg-semantic-purple/15 text-semantic-purple border-semantic-purple/20",
        accent:
          "bg-teal-ghost text-teal border-teal-border",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
