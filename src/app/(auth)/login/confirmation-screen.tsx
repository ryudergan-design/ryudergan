'use client'

import { useState, useEffect, useCallback } from 'react'
import { sendMagicLink, requestPasswordReset } from '@/app/(auth)/actions'
import { Mail, ArrowLeft, Loader2 } from 'lucide-react'

interface ConfirmationScreenProps {
  type: 'magic-link' | 'password-reset'
  email: string
  onBack: () => void
}

const COOLDOWN_SECONDS = 60

export function ConfirmationScreen({ type, email, onBack }: ConfirmationScreenProps) {
  const [cooldown, setCooldown] = useState(COOLDOWN_SECONDS)
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState<string | null>(null)

  useEffect(() => {
    if (cooldown <= 0) return

    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1)
    }, 1000)

    return () => clearInterval(timer)
  }, [cooldown])

  const handleResend = useCallback(async () => {
    setResending(true)
    setResendMessage(null)

    try {
      const formData = new FormData()
      formData.set('email', email)

      const result =
        type === 'magic-link'
          ? await sendMagicLink(formData)
          : await requestPasswordReset(formData)

      if (result.error) {
        setResendMessage('Erro ao reenviar. Tente novamente.')
      } else {
        setResendMessage('Email reenviado com sucesso!')
        setCooldown(COOLDOWN_SECONDS)
      }
    } finally {
      setResending(false)
    }
  }, [email, type])

  const description =
    type === 'magic-link'
      ? `Enviamos um link magico para ${email}`
      : `Enviamos um link de recuperacao para ${email}`

  return (
    <div className="flex flex-col items-center text-center" style={{ gap: '24px', paddingTop: '8px' }}>
      <div
        className="auth-anim-hero flex items-center justify-center rounded-full"
        style={{
          width: '64px',
          height: '64px',
          background: 'rgba(3,221,221,0.08)',
          border: '1px solid rgba(3,221,221,0.15)',
        }}
      >
        <Mail style={{ width: '32px', height: '32px', color: '#03DDDD' }} />
      </div>

      <div>
        <h2
          className="auth-anim-title font-display"
          style={{
            fontSize: 'clamp(22px, 2.4vw, 28px)',
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '-0.04em',
            lineHeight: 1.05,
            marginBottom: '10px',
          }}
        >
          Verifique seu email
        </h2>
        <p
          className="auth-anim-sub"
          style={{
            fontSize: '13px',
            fontWeight: 400,
            color: 'rgba(232,236,240,0.38)',
            lineHeight: 1.5,
            marginBottom: 0,
          }}
        >
          {description}
        </p>
      </div>

      <div className="w-full auth-anim-btn" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <button
          type="button"
          className="auth-btn-outline"
          disabled={cooldown > 0 || resending}
          onClick={handleResend}
        >
          {resending ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Reenviando…
            </span>
          ) : cooldown > 0 ? (
            `Reenviar email (${cooldown}s)`
          ) : (
            'Reenviar email'
          )}
        </button>

        {resendMessage && (
          <p
            style={{
              fontSize: '12px',
              color: resendMessage.includes('sucesso')
                ? 'rgba(74,222,128,0.85)'
                : 'rgba(239,68,68,0.85)',
            }}
          >
            {resendMessage}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={onBack}
        className="auth-anim-forgot flex items-center gap-1"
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
