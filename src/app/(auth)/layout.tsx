import './auth.css'

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="h-screen w-screen overflow-hidden" style={{ background: '#020F1A' }}>
      {/* ── BACKGROUND LAYERS ── */}
      <div className="auth-bg">
        <div className="auth-bg-base" />
        <div className="auth-bg-bands" />
        <div className="auth-bg-grain" />
        <div className="auth-bg-vignette" />
      </div>
      <div className="auth-glow-r" />
      <div className="auth-glow-div" />

      {/* ── SCENE — SPLIT 50/50 ── */}
      <div className="relative z-10 grid h-screen w-full grid-cols-1 md:grid-cols-2">
        {/* ── LEFT — BRAND ── */}
        <div className="hidden md:flex flex-col items-center justify-center relative" style={{ padding: '0 4% 0 6%' }}>
          {/* Logo + orbit container */}
          <div
            className="auth-anim-hero relative flex items-center justify-center"
            style={{ width: 'clamp(300px, 32vw, 420px)', height: 'clamp(300px, 32vw, 420px)' }}
          >
            <div className="auth-orbit" />
            <div className="auth-orbit2" />
            <div className="auth-orbit3" />
            <div className="relative z-[2] flex flex-col items-center text-center" style={{ gap: '6px' }}>
              <span className="auth-hero-i9 font-display block">i9</span>
              <div className="auth-hero-auto font-display flex items-baseline" style={{ gap: '2px' }}>
                Automations<span style={{ color: '#03DDDD', fontWeight: 200 }}>.</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT — FORM ── */}
        <div className="flex flex-col items-center md:items-start justify-center px-6 md:px-[8%] lg:px-[10%] relative">
          <div className="w-full" style={{ maxWidth: '360px' }}>
            {children}
          </div>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <div className="auth-anim-footer fixed bottom-[26px] left-0 right-0 text-center z-20">
        <p style={{ fontFamily: 'var(--font-dm-sans), sans-serif', fontSize: '11px', fontWeight: 400, color: 'rgba(232,244,255,0.16)', letterSpacing: '0.06em' }}>
          &copy; 2026 i9 Automations — Elevate Ecom Group
        </p>
      </div>
    </div>
  )
}
