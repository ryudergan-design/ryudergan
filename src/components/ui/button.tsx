import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all duration-base focus-visible:outline-none focus-visible:ring-0 focus-visible:shadow-focus disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-surface-raise border border-[rgba(200,205,214,0.11)] text-metal-silverSoft hover:border-[rgba(200,205,214,0.22)] hover:shadow-glow",
        destructive:
          "bg-[rgba(224,125,125,0.15)] text-semantic-negative border border-semantic-negative/20 hover:bg-[rgba(224,125,125,0.25)]",
        outline:
          "border border-[rgba(200,205,214,0.11)] bg-transparent text-metal-silverSoft hover:bg-surface-raise hover:border-[rgba(200,205,214,0.22)]",
        secondary:
          "bg-surface-alt text-metal-silverDim hover:text-metal-silverSoft hover:bg-surface-raise",
        ghost: "text-metal-silverDim hover:bg-surface-raise hover:text-metal-silverSoft",
        link: "text-metal-silver underline-offset-4 hover:underline",
        solid:
          "bg-teal text-[#050F14] font-semibold hover:bg-[#1AEEEE] shadow-[0_0_28px_rgba(3,221,221,0.22)] hover:shadow-[0_0_40px_rgba(3,221,221,0.35)]",
        success:
          "bg-[rgba(143,212,168,0.15)] text-semantic-positive border border-semantic-positive/20 hover:bg-[rgba(143,212,168,0.25)]",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-10 rounded-md px-8",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
