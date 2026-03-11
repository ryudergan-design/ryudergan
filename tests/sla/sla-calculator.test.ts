import { describe, it } from 'vitest'

describe('sla-calculator', () => {
  describe('calculateSlaProgress', () => {
    it.todo('returns green status when >50% time remaining')
    it.todo('returns yellow status when 25-50% time remaining')
    it.todo('returns red status when <25% time remaining')
    it.todo('accounts for paused time by using pausedAt as now')
    it.todo('adds elapsedPaused minutes to effective due date')
  })

  describe('isWithinBusinessHours', () => {
    it.todo('returns true during working hours on working day')
    it.todo('returns false outside working hours')
    it.todo('returns false on non-working day')
  })

  describe('formatTimeRemaining', () => {
    it.todo('formats positive minutes as Xh Ym')
    it.todo('returns Estourado for negative minutes')
  })
})
