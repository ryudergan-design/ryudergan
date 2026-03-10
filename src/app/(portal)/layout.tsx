import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PortalHeader } from "@/components/portal/portal-header"
import './portal.css'

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/login")
  }

  // Fetch user profile for display name
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("full_name, organization_id")
    .eq("user_id", user.id)
    .single()

  const userName = profile?.full_name ?? user.email?.split("@")[0] ?? "Usuario"
  const userEmail = user.email ?? ""

  return (
    <div style={{ minHeight: "100vh", fontFamily: "var(--font-dm-sans), sans-serif", position: "relative", color: "#E8F4FF", background: "#020F1A" }}>
      {/* ── BACKGROUND LAYERS ── */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0 }}>
        {/* Layer 1 — base blobs (navy) */}
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse 90% 75% at 78% 10%, rgba(3,221,221,0.08) 0%, transparent 58%), radial-gradient(ellipse 60% 55% at 92% 88%, rgba(3,100,140,0.12) 0%, transparent 55%), radial-gradient(ellipse 75% 60% at 8% 65%, rgba(4,46,70,0.40) 0%, transparent 60%), radial-gradient(ellipse 45% 40% at 50% 42%, rgba(3,30,47,0.30) 0%, transparent 50%), #020F1A",
          animation: "portalBlobDrift 20s ease-in-out infinite alternate",
        }} />
        {/* Layer 2 — diagonal bands (teal) */}
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(-48deg, transparent 0%, transparent 20%, rgba(3,221,221,0.028) 22%, rgba(3,221,221,0.055) 26%, rgba(3,221,221,0.028) 30%, transparent 32%, transparent 44%, rgba(3,221,221,0.018) 46%, rgba(3,221,221,0.038) 49%, rgba(3,221,221,0.018) 52%, transparent 54%, transparent 68%, rgba(3,221,221,0.012) 70%, rgba(3,221,221,0.024) 72%, rgba(3,221,221,0.012) 74%, transparent 76%)",
          mixBlendMode: "screen",
        }} />
        {/* Layer 3 — grain */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.65,
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='280'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.80' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='280' height='280' filter='url(%23g)'/%3E%3C/svg%3E\")",
          backgroundSize: "280px 280px",
          animation: "portalGrainS 0.85s steps(3) infinite",
          mixBlendMode: "overlay",
        }} />
        {/* Layer 4 — vignette */}
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse 130% 100% at 50% 50%, transparent 25%, rgba(0,0,0,0.58) 100%)",
        }} />
      </div>

      {/* Ambient glow upper-right */}
      <div style={{
        position: "fixed", top: "-12vh", right: "-6vw",
        width: "52vw", height: "60vh",
        background: "radial-gradient(ellipse, rgba(3,221,221,0.08) 0%, transparent 68%)",
        zIndex: 1, pointerEvents: "none",
        animation: "portalGlowFloat 14s ease-in-out infinite alternate",
      }} />

      {/* Content — above fixed background */}
      <div style={{ position: "relative", zIndex: 2 }}>
        <PortalHeader userName={userName} userEmail={userEmail} />

        <main className="container mx-auto px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Footer */}
        <div style={{ textAlign: "center", padding: "0 0 28px", borderTop: "1px solid rgba(3,221,221,0.07)", paddingTop: 24 }}>
          <p style={{ fontFamily: "var(--font-dm-sans), sans-serif", fontSize: 11, color: "rgba(232,244,255,0.16)", letterSpacing: ".04em" }}>
            &copy; 2026 i9 Automations — Elevate Ecom Group
          </p>
        </div>
      </div>
    </div>
  )
}
