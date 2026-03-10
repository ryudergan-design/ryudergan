'use client'

import { useState } from 'react'
import { LoginForm } from './login-form'
import { MagicLinkForm } from './magic-link-form'
import { ForgotPasswordForm } from './forgot-password-form'
import { ConfirmationScreen } from './confirmation-screen'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

type View =
  | { type: 'login' }
  | { type: 'forgot-password' }
  | { type: 'confirmation'; confirmationType: 'magic-link' | 'password-reset'; email: string }

type LoginTab = 'senha' | 'magic-link'

function LoginPageContent() {
  const searchParams = useSearchParams()
  const [view, setView] = useState<View>({ type: 'login' })
  const [activeTab, setActiveTab] = useState<LoginTab>('senha')

  const errorParam = searchParams.get('error')
  const expiredParam = searchParams.get('expired')

  const showForgotPassword = () => setView({ type: 'forgot-password' })
  const showLogin = () => setView({ type: 'login' })
  const showConfirmation = (confirmationType: 'magic-link' | 'password-reset', email: string) =>
    setView({ type: 'confirmation', confirmationType, email })

  return (
    <>
      {/* Mobile brand header */}
      <div className="md:hidden mb-8 text-center">
        <span className="auth-hero-i9 font-display" style={{ fontSize: '48px' }}>i9</span>
        <div className="auth-hero-auto font-display flex items-baseline justify-center mt-1" style={{ fontSize: '18px', gap: '2px' }}>
          Automations<span style={{ color: '#03DDDD', fontWeight: 200 }}>.</span>
        </div>
      </div>

      {expiredParam === 'true' && (
        <div className="mb-4 rounded-[10px] px-3 py-2 text-sm" style={{ border: '1px solid rgba(250,204,21,0.30)', background: 'rgba(250,204,21,0.08)', color: 'rgba(250,204,21,0.85)' }}>
          Sua sessao expirou. Faca login novamente.
        </div>
      )}

      {errorParam === 'link-invalido' && (
        <div className="mb-4 rounded-[10px] px-3 py-2 text-sm" style={{ border: '1px solid rgba(239,68,68,0.30)', background: 'rgba(239,68,68,0.08)', color: 'rgba(239,68,68,0.85)' }}>
          Link invalido ou expirado. Solicite um novo.
        </div>
      )}

      {view.type === 'login' && (
        <>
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
            Entrar
          </h1>
          <p
            className="auth-anim-sub"
            style={{
              fontSize: '13px',
              fontWeight: 400,
              color: 'rgba(232,236,240,0.38)',
              lineHeight: 1.5,
              marginBottom: '28px',
            }}
          >
            Acesse o sistema de chamados i9 Automations
          </p>

          {/* Custom tabs */}
          <div className="auth-anim-field1">
            <div className="auth-tabs-list">
              <button
                type="button"
                className="auth-tab-trigger"
                data-active={activeTab === 'senha'}
                onClick={() => setActiveTab('senha')}
              >
                Senha
              </button>
              <button
                type="button"
                className="auth-tab-trigger"
                data-active={activeTab === 'magic-link'}
                onClick={() => setActiveTab('magic-link')}
              >
                Magic Link
              </button>
            </div>
          </div>

          {activeTab === 'senha' && (
            <LoginForm onForgotPassword={showForgotPassword} />
          )}

          {activeTab === 'magic-link' && (
            <MagicLinkForm
              onForgotPassword={showForgotPassword}
              onSuccess={(email) => showConfirmation('magic-link', email)}
            />
          )}
        </>
      )}

      {view.type === 'forgot-password' && (
        <ForgotPasswordForm
          onBack={showLogin}
          onSuccess={(email) => showConfirmation('password-reset', email)}
        />
      )}

      {view.type === 'confirmation' && (
        <ConfirmationScreen
          type={view.confirmationType}
          email={view.email}
          onBack={showLogin}
        />
      )}
    </>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageContent />
    </Suspense>
  )
}
