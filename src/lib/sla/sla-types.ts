export interface BusinessHours {
  start_hour: number
  start_minute: number
  end_hour: number
  end_minute: number
  working_days: number[] // 0=Sun, 1=Mon, ..., 6=Sat
  timezone: string
}

export interface PriorityTimes {
  urgent: { response_minutes: number; resolution_minutes: number }
  high: { response_minutes: number; resolution_minutes: number }
  medium: { response_minutes: number; resolution_minutes: number }
  low: { response_minutes: number; resolution_minutes: number }
}

export type SlaStatus = 'green' | 'yellow' | 'red'

export interface SlaProgress {
  percentRemaining: number
  minutesRemaining: number
  status: SlaStatus
  isPaused: boolean
  formattedTime: string
}
