import { addMinutes, differenceInMinutes } from 'date-fns'
import { BusinessHours, SlaProgress, SlaStatus } from './sla-types'

/**
 * Checks if a given date falls within the configured business hours.
 */
export function isWithinBusinessHours(date: Date, bh: BusinessHours): boolean {
  // Use toLocaleString to get components in the target timezone
  // Note: this is a simple way to get timezone-aware components without extra libraries
  const tzDateStr = date.toLocaleString('en-US', { timeZone: bh.timezone })
  const tzDate = new Date(tzDateStr)
  
  const day = tzDate.getDay() // 0=Sun, 1=Mon, ..., 6=Sat
  const hour = tzDate.getHours()
  const minute = tzDate.getMinutes()

  if (!bh.working_days.includes(day)) return false

  const currentTimeMinutes = hour * 60 + minute
  const startTimeMinutes = bh.start_hour * 60 + bh.start_minute
  const endTimeMinutes = bh.end_hour * 60 + bh.end_minute

  return currentTimeMinutes >= startTimeMinutes && currentTimeMinutes < endTimeMinutes
}

/**
 * Calculates SLA progress based on current state.
 * dueAt is the wall-clock timestamp when the SLA breaches.
 * totalMinutes is the original SLA duration in business minutes.
 * pausedAt is the timestamp when the ticket was paused (if currently paused).
 * elapsedPaused is the total minutes already spent in paused state.
 */
export function calculateSlaProgress(
  dueAt: Date | null,
  totalMinutes: number,
  pausedAt: Date | null,
  elapsedPaused: number,
  _businessHours: BusinessHours
): SlaProgress {
  if (!dueAt || totalMinutes <= 0) {
    return {
      percentRemaining: 100,
      minutesRemaining: 0,
      status: 'green',
      isPaused: false,
      formattedTime: '--'
    }
  }

  const now = pausedAt || new Date()
  const isPaused = !!pausedAt
  
  // Effective due date considering total paused time
  // If the SLA was calculated as a wall-clock time including business hours,
  // then any pause time shifts that wall-clock time forward.
  const effectiveDue = addMinutes(dueAt, elapsedPaused)
  
  const minutesRemaining = differenceInMinutes(effectiveDue, now)
  
  // Progress status based on remaining percentage
  // If minutesRemaining > totalMinutes, we clamp to 100%
  const percentRemaining = Math.max(0, Math.min(100, (minutesRemaining / totalMinutes) * 100))
  
  let status: SlaStatus = 'green'
  if (minutesRemaining <= 0) {
    status = 'red'
  } else if (percentRemaining < 25) {
    status = 'red'
  } else if (percentRemaining < 50) {
    status = 'yellow'
  }

  return {
    percentRemaining,
    minutesRemaining,
    status,
    isPaused,
    formattedTime: formatTimeRemaining(minutesRemaining)
  }
}

/**
 * Formats remaining minutes as a human-readable string.
 */
export function formatTimeRemaining(minutes: number): string {
  if (minutes <= 0) return 'Estourado'
  
  const h = Math.floor(minutes / 60)
  const m = Math.floor(minutes % 60)
  
  if (h > 0) {
    return `${h}h ${m}m`
  }
  return `${m}m`
}
