import { useState, useEffect } from 'react'
import { BusinessHours, SlaProgress } from './sla-types'
import { calculateSlaProgress } from './sla-calculator'

interface UseSlaCountdownParams {
  dueAt: Date | string | null
  totalMinutes: number
  pausedAt: Date | string | null
  elapsedPaused: number
  businessHours: BusinessHours
}

export function useSlaCountdown({
  dueAt,
  totalMinutes,
  pausedAt,
  elapsedPaused,
  businessHours
}: UseSlaCountdownParams): SlaProgress | null {
  const [progress, setProgress] = useState<SlaProgress | null>(() => {
    if (!dueAt) return null
    const due = typeof dueAt === 'string' ? new Date(dueAt) : dueAt
    const paused = typeof pausedAt === 'string' ? new Date(pausedAt) : pausedAt
    return calculateSlaProgress(due, totalMinutes, paused, elapsedPaused, businessHours)
  })

  useEffect(() => {
    if (!dueAt) {
      setProgress(null)
      return
    }

    const update = () => {
      const due = typeof dueAt === 'string' ? new Date(dueAt) : dueAt
      const paused = typeof pausedAt === 'string' ? new Date(pausedAt) : pausedAt
      const newProgress = calculateSlaProgress(
        due, 
        totalMinutes, 
        paused, 
        elapsedPaused, 
        businessHours
      )
      setProgress(newProgress)
    }

    // Update once immediately on effect run
    update()

    // Refresh every 60 seconds
    const interval = setInterval(update, 60000)

    return () => clearInterval(interval)
  }, [dueAt, totalMinutes, pausedAt, elapsedPaused, businessHours])

  return progress
}
