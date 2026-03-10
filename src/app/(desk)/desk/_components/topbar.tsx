'use client'

import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { SearchTrigger } from '@/components/search/search-trigger'

interface TopbarProps {
  userName: string
  userAvatar: string | null
  onNewTicket?: () => void
  onSearchOpen?: () => void
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

/**
 * Top navigation bar for the Desk workspace.
 * Shows logo, search placeholder, + Novo Ticket button, and user avatar.
 */
export function Topbar({ userName, userAvatar, onNewTicket, onSearchOpen }: TopbarProps) {
  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4">
      {/* Logo */}
      <h1 className="font-sora text-lg font-bold tracking-tight text-foreground">
        I9 Desk
      </h1>

      {/* Search trigger (opens Ctrl+K command palette) */}
      <div className="flex flex-1 justify-center">
        <div className="w-full max-w-md">
          <SearchTrigger onOpen={onSearchOpen ?? (() => {})} />
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button size="sm" className="gap-1.5" onClick={onNewTicket}>
          <Plus className="h-4 w-4" />
          Novo Ticket
        </Button>

        <Avatar className="h-8 w-8">
          {userAvatar && <AvatarImage src={userAvatar} alt={userName} />}
          <AvatarFallback className="text-xs">
            {getInitials(userName)}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}
