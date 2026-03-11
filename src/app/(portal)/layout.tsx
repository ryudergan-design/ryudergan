import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { PortalHeader } from "@/components/portal/portal-header"
import './portal.css'

/**
 * Portal Layout -- Dedicated futuristic aesthetic for requesters.
 * Uses portal.css for animations and complex background layers.
 */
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

  const userName = profile?.full_name ?? user.email?.split("@")[0] ?? "Usuário"
  const userEmail = user.email ?? ""

  return (
    <div className="portal-root min-h-screen relative text-[#E8F4FF] bg-[#020F1A] font-sans">
      {/* ── BACKGROUND LAYERS (Defined in portal.css) ── */}
      <div className="portal-bg">
        <div className="portal-bg-base" />
        <div className="portal-bg-bands" />
        <div className="portal-bg-grain" />
        <div className="portal-bg-vignette" />
      </div>

      {/* Ambient glow upper-right */}
      <div className="portal-glow" />

      {/* Content — above fixed background */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <PortalHeader userName={userName} userEmail={userEmail} />

        <main className="flex-1 container mx-auto px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="py-8 border-t border-[#03DDDD]/10 text-center">
          <p className="text-[11px] text-[#E8F4FF]/20 tracking-wider uppercase">
            &copy; 2026 i9 Automations — Elevate Ecom Group
          </p>
        </footer>
      </div>
    </div>
  )
}
