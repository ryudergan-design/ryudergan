import * as React from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

interface StepFormProps {
  steps: { label: string; description?: string }[]
  currentStep: number
  className?: string
}

function StepForm({ steps, currentStep, className }: StepFormProps) {
  return (
    <div className={cn("flex items-start w-full", className)}>
      {steps.map((step, index) => (
        <React.Fragment key={index}>
          <div className="flex flex-col items-center flex-1 min-w-0">
            <StepCircle index={index} currentStep={currentStep} />
            <span
              className={cn(
                "text-xs font-medium mt-1 text-center truncate w-full px-1",
                index < currentStep && "text-metal-silverSoft",
                index === currentStep && "text-metal-white font-semibold",
                index > currentStep && "text-metal-silverDim"
              )}
            >
              {step.label}
            </span>
            {step.description && (
              <span className="text-[10px] text-metal-silverDim text-center truncate w-full px-1">
                {step.description}
              </span>
            )}
          </div>
          {index < steps.length - 1 && (
            <div
              className={cn(
                "h-px flex-1 mt-4 min-w-[16px]",
                index < currentStep
                  ? "bg-semantic-positive"
                  : "bg-[rgba(200,205,214,0.11)]"
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

function StepCircle({
  index,
  currentStep,
}: {
  index: number
  currentStep: number
}) {
  const baseClasses = "h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0"

  if (index < currentStep) {
    return (
      <div className={cn(baseClasses, "bg-semantic-positive text-surface-base")}>
        <Check className="h-4 w-4" />
      </div>
    )
  }

  if (index === currentStep) {
    return (
      <div className={cn(baseClasses, "bg-metal-silver text-surface-base")}>
        {index + 1}
      </div>
    )
  }

  return (
    <div
      className={cn(
        baseClasses,
        "bg-surface-raise text-metal-silverDim border border-[rgba(200,205,214,0.11)]"
      )}
    >
      {index + 1}
    </div>
  )
}

export { StepForm }
export type { StepFormProps }
