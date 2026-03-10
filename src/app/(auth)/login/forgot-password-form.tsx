'use client'

import { useState } from 'react'
import { requestPasswordReset } from '@/app/(auth)/actions'
import { ArrowLeft, Loader2 } from 'lucide-react'

interface ForgotPasswordFormProps {
  onBack: () => void
  onSuccess: (email: string) => void
}

export function ForgotPasswordForm({ onBack, onSuccess }: ForgotPasswordFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(formData: FormData) {
    setError(null)
    setPending(true)

    try {
      const email = formData.get('email') as string
      const result = await requestPasswordReset(formData)

      if (result.error) {
        if (typeof result.error === 'string') {
          setError(result.error)
        } else {
          const fieldErrors = result.error as Record<string, string[]>
          const firstError = Object.values(fieldErrors)[0]?.[0]
          setError(firstError || 'Erro ao enviar email de recuperacao.')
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
    <div>
      <h1
        className="auth-anim-title font-display"
        style={{
          fontSize: 'clamp(26px, 2.8vw, 34px)',
          fontWeight: 700,
          color: '#FFFFFF',
          letterSpacing: '-0.04em',
          lineHeight: 1.05,
          marginBottom: '8px',
        }}
      >
        Recuperar senha
      </h1>
      <p
        className="auth-anim-sub"
        style={{
          fontSize: '13px',
          fontWeight: 400,
          color: 'rgba(232,236,240,0.38)',
          lineHeight: 1.5,
          marginBottom: '36px',
        }}
      >
        Insira seu email para receber um link de recuperacao.
      </p>

      <form action={handleSubmit}>
        <div className="flex flex-col" style={{ gap: '14px', marginBottom: '28px' }}>
          <div className="auth-anim-field1 flex flex-col" style={{ gap: '6px' }}>
            <label
              htmlFor="reset-email"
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
                id="reset-email"
                name="email"
                type="email"
                placeholder="seu@email.com"
                autoComplete="email"
                required
              />
            </div>
          </div>
        </div>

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

        <div className="auth-anim-btn">
          <button type="submit" className="auth-btn-submit" disabled={pending}>
            {pending ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Enviando…
              </span>
            ) : (
              'Enviar email de recuperacao'
            )}
          </button>
        </div>
      </form>

      <button
        type="button"
        onClick={onBack}
        className="auth-anim-forgot flex items-center gap-1 mt-6"
        style={{
          fontSize: '12px',
          color: 'rgba(232,236,240,0.28)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          transition: 'color 0.18s',
        }}
        onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(232,236,240,0.60)')}
        onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(232,236,240,0.28)')}
      >
        <ArrowLeft className="h-3 w-3" />
        Voltar ao login
      </button>
    </div>
  )
}
