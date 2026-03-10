'use client'

import { useState } from 'react'
import { loginWithPassword } from '@/app/(auth)/actions'
import { Loader2 } from 'lucide-react'

interface LoginFormProps {
  onForgotPassword: () => void
}

export function LoginForm({ onForgotPassword }: LoginFormProps) {
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [pending, setPending] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(formData: FormData) {
    setErrors({})
    setPending(true)

    try {
      const result = await loginWithPassword(formData)

      if (result?.error) {
        setErrors(result.error)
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
            htmlFor="login-email"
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
              id="login-email"
              name="email"
              type="email"
              placeholder="seu@email.com"
              autoComplete="email"
              required
            />
          </div>
          {errors?.email && (
            <p style={{ fontSize: '12px', color: 'rgba(239,68,68,0.85)' }}>{errors.email[0]}</p>
          )}
        </div>

        {/* Password field */}
        <div className="auth-anim-field2 flex flex-col" style={{ gap: '6px' }}>
          <label
            htmlFor="login-password"
            style={{
              fontSize: '10px',
              fontWeight: 600,
              letterSpacing: '0.10em',
              textTransform: 'uppercase' as const,
              color: 'rgba(232,236,240,0.28)',
            }}
          >
            Senha
          </label>
          <div className="auth-field-wrap">
            <input
              className="auth-field-input"
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Sua senha"
              autoComplete="current-password"
              required
              style={{ paddingRight: '70px' }}
            />
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: 'absolute',
                right: '14px',
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: '11px',
                fontWeight: 500,
                color: 'rgba(232,236,240,0.26)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                letterSpacing: '0.03em',
                padding: '4px 6px',
                transition: 'color 0.18s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'rgba(232,236,240,0.60)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'rgba(232,236,240,0.26)')}
            >
              {showPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
          {errors?.password && (
            <p style={{ fontSize: '12px', color: 'rgba(239,68,68,0.85)' }}>{errors.password[0]}</p>
          )}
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

      {/* Form-level error */}
      {errors?._form && (
        <div
          className="mb-4 rounded-[10px] px-3 py-2 text-sm"
          style={{
            border: '1px solid rgba(239,68,68,0.30)',
            background: 'rgba(239,68,68,0.08)',
            color: 'rgba(239,68,68,0.85)',
          }}
        >
          {errors._form[0]}
        </div>
      )}

      {/* Submit button */}
      <div className="auth-anim-btn">
        <button type="submit" className="auth-btn-submit" disabled={pending}>
          {pending ? (
            <span className="flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Entrando…
            </span>
          ) : (
            'Entrar'
          )}
        </button>
      </div>
    </form>
  )
}
