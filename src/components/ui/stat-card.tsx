import * as React from "react"
import { ArrowUp, ArrowDown, Minus } from "lucide-react"

import { cn } from "@/lib/utils"
import { Card } from "@/components/ui/card"

interface StatCardProps {
  label: string
  value: string | number
  sub?: string
  color?: string
  trend?: number
  icon?: React.ReactNode
  className?: string
}

function StatCard({ label, value, sub, color, trend, icon, className }: StatCardProps) {
  return (
    <Card
      className={cn("p-4", className)}
      style={color ? { borderLeftWidth: 3, borderLeftColor: color } : undefined}
    >
      <div className="flex justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-[9px] uppercase tracking-[0.16em] font-bold text-[rgba(239,241,245,0.16)] font-sans">
            {label}
          </span>
          <span className="font-display text-2xl font-bold text-metal-white">
            {value}
          </span>
          {sub && (
            <span className="text-xs text-metal-silverDim">{sub}</span>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          {icon && (
            <div className="bg-surface-raise rounded-lg p-2">
              {icon}
            </div>
          )}
          {trend !== undefined && (
            <TrendBadge trend={trend} />
          )}
        </div>
      </div>
    </Card>
  )
}

function TrendBadge({ trend }: { trend: number }) {
  if (trend > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-semantic-positive">
        <ArrowUp className="h-3 w-3" />
        {trend}%
      </span>
    )
  }

  if (trend < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-semantic-negative">
        <ArrowDown className="h-3 w-3" />
        {Math.abs(trend)}%
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-metal-silverDim">
      <Minus className="h-3 w-3" />
      0%
    </span>
  )
}

export { StatCard }
export type { StatCardProps }
