import { describe, it } from 'vitest'

describe('sendNotification', () => {
  it.todo('sends email via Resend when email_enabled is true')
  it.todo('skips email when email_enabled is false')
  it.todo('creates in-app notification when in_app_enabled is true')
  it.todo('uses correct React Email template for each event type')
  it.todo('gracefully handles missing RESEND_API_KEY')
  it.todo('does not throw on Resend API errors (fire-and-forget)')
})
