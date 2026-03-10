'use client'

import { useState } from 'react'
import { sendMagicLink } from '@/app/(auth)/actions'
import { Loader2 } from 'lucide-react'

interface MagicLinkFormProps {
  onForgotPassword: () => void
  onSuccess: (email: string) => void
}

export function MagicLinkForm({ onForgotPassword, onSuccess }: MagicLinkFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(formData: FormData) {
    setError(null)
    setPending(true)

    try {
      const email = formData.get('email') as string
      const result = await sendMagicLink(formData)

      if (result.error) {
        if (typeof result.error === 'string') {
          setError(result.error)
        } else {
          const fieldErrors = result.error as Record<string, string[]>
          const firstError = Object.values(fieldErrors)[0]?.[0]
          setError(firstError || 'Erro ao enviar o link.')
        }
        return
      }

      if (result.success) {
        onSuccess(email)
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <form action={handleSubmit}>
      <div className="flex flex-col" style={{ gap: '14px', marginBottom: '10px' }}>
        {/* Email field */}
        <div className="auth-anim-field1 flex flex-col" style={{ gap: '6px' }}>
          <label
            htmlFor="magic-email"
            style={{
              fontSize: '10px',
              fontWeight: 600,
              letterSpacing: '0.10em',
              textTransform: 'uppercase' as const,
              color: 'rgba(232,236,240,0.28)',
            }}
          >
            E-mail
          </label>
          <div className="auth-field-wrap">
            <input
              className="auth-field-input"
              id="magic-email"
              name="email"
              type="email"
              placeholder="seu@email.com"
              autoComplete="email"
              required
            />
          </div>
        </div>
      </div>

      {/* Forgot password */}
      <div className="auth-anim-forgot flex justify-end" style={{ marginTop: '8px', marginBottom: '28px' }}>
        <button
          type="button"
          onClick={onForgotPassword}
          style={{
            fontSize: '11.5px',
            color: 'rgba(232,236,240,0.28)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            letterSpacing: '0.01em',
            transition: 'color 0.18s',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#03DDDD')}
          onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(232,236,240,0.28)')}
        >
          Esqueceu a senha?
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          className="mb-4 rounded-[10px] px-3 py-2 text-sm"
          style={{
            border: '1px solid rgba(239,68,68,0.30)',
            background: 'rgba(239,68,68,0.08)',
            color: 'rgba(239,68,68,0.85)',
          }}
        >
          {error}
        </div>
      )}

      {/* Submit button */}
      <div className="auth-anim-btn">
        <button type="submit" className="auth-btn-submit" disabled={pending}>
          {pending ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Enviando…
            </span>
          ) : (
            'Enviar link magico'
          )}
        </button>
      </div>
    </form>
  )
}
