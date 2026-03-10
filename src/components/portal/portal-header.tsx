"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogOut, User, Ticket, BookOpen } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { logout } from "@/app/(auth)/actions"

interface PortalHeaderProps {
  userName: string
  userEmail: string
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

const NAV_LINKS = [
  { href: "/portal/tickets", label: "Meus Tickets", icon: Ticket },
  { href: "/portal/knowledge", label: "Base de Conhecimento", icon: BookOpen },
]

export function PortalHeader({ userName, userEmail }: PortalHeaderProps) {
  const pathname = usePathname()

  return (
    <header className="portal-topbar">
      <div className="portal-topbar-shimmer" />

      <div className="flex items-center justify-between w-full max-w-7xl mx-auto">
        {/* Left: Logo */}
        <Link
          href="/portal"
          style={{
            fontFamily: "var(--font-sora), 'Sora', sans-serif",
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            color: "#03DDDD",
            textDecoration: "none",
          }}
        >
          I9 Desk
        </Link>

        {/* Center: Navigation */}
        <nav className="hidden sm:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname.startsWith(link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                className="portal-tab"
                style={{
                  color: isActive
                    ? "#03DDDD"
                    : "rgba(232,244,255,0.55)",
                  borderBottom: isActive
                    ? "2px solid #03DDDD"
                    : "2px solid transparent",
                }}
              >
                <link.icon size={15} />
                {link.label}
              </Link>
            )
          })}
        </nav>

        {/* Right: User avatar dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="flex items-center gap-2 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#03DDDD]/50"
              style={{ cursor: "pointer", background: "none", border: "none" }}
            >
              <Avatar className="h-8 w-8 border border-[rgba(3,221,221,0.15)]">
                <AvatarFallback
                  className="text-xs font-semibold"
                  style={{
                    background: "rgba(3,221,221,0.12)",
                    color: "#03DDDD",
                  }}
                >
                  {getInitials(userName)}
                </AvatarFallback>
              </Avatar>
              <span
                className="hidden md:inline text-sm"
                style={{ color: "rgba(232,244,255,0.70)" }}
              >
                {userName}
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48"
            style={{
              background: "rgba(4,31,46,0.95)",
              backdropFilter: "blur(20px)",
              border: "1px solid rgba(3,221,221,0.10)",
            }}
          >
            <div className="px-3 py-2">
              <p className="text-sm font-medium" style={{ color: "#E8F4FF" }}>
                {userName}
              </p>
              <p className="text-xs" style={{ color: "rgba(232,244,255,0.45)" }}>
                {userEmail}
              </p>
            </div>
            <DropdownMenuSeparator style={{ background: "rgba(3,221,221,0.08)" }} />
            <DropdownMenuItem asChild>
              <Link
                href="/conta"
                className="flex items-center gap-2 cursor-pointer"
                style={{ color: "rgba(232,244,255,0.70)" }}
              >
                <User size={14} />
                Minha Conta
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator style={{ background: "rgba(3,221,221,0.08)" }} />
            <DropdownMenuItem asChild>
              <form action={logout} className="w-full">
                <button
                  type="submit"
                  className="flex items-center gap-2 w-full text-left cursor-pointer"
                  style={{
                    color: "rgba(232,244,255,0.70)",
                    background: "none",
                    border: "none",
                    padding: 0,
                    font: "inherit",
                  }}
                >
                  <LogOut size={14} />
                  Sair
                </button>
              </form>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
