'use client'

import {
  LayoutDashboard,
  Ticket,
  BarChart3,
  Settings,
} from 'lucide-react'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

interface IconSidebarProps {
  selectedView: string
  onSelectView: (view: string) => void
  userName: string
  userAvatar: string | null
}

const topItems = [
  { id: 'all', label: 'Desk', icon: LayoutDashboard },
  { id: 'tickets', label: 'Tickets', icon: Ticket },
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
]

const bottomItems = [
  { id: 'settings', label: 'Configuracoes', icon: Settings },
]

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
 * Navy icon sidebar with active blue left indicator.
 * Fixed width (~60px), full height.
 */
export function IconSidebar({
  selectedView,
  onSelectView,
  userName,
  userAvatar,
}: IconSidebarProps) {
  return (
    <TooltipProvider delayDuration={200}>
      <nav className="flex h-full w-[60px] flex-col items-center bg-slate-900 py-4">
        {/* Top icons */}
        <div className="flex flex-col items-center gap-1">
          {topItems.map((item) => {
            const isActive = selectedView === item.id
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onSelectView(item.id)}
                    className={cn(
                      'relative flex h-10 w-10 items-center justify-center rounded-md transition-colors',
                      isActive
                        ? 'bg-slate-800 text-blue-400'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-blue-500" />
                    )}
                    <item.icon className="h-5 w-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  {item.label}
                </TooltipContent>
              </Tooltip>
            )
          })}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Bottom icons */}
        <div className="flex flex-col items-center gap-1">
          {bottomItems.map((item) => {
            const isActive = selectedView === item.id
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onSelectView(item.id)}
                    className={cn(
                      'relative flex h-10 w-10 items-center justify-center rounded-md transition-colors',
                      isActive
                        ? 'bg-slate-800 text-blue-400'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-blue-500" />
                    )}
                    <item.icon className="h-5 w-5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" sideOffset={8}>
                  {item.label}
                </TooltipContent>
              </Tooltip>
            )
          })}

          {/* User avatar */}
          <Tooltip>
            <TooltipTrigger asChild>
              <button className="mt-2 flex items-center justify-center">
                <Avatar className="h-8 w-8">
                  {userAvatar && <AvatarImage src={userAvatar} alt={userName} />}
                  <AvatarFallback className="bg-slate-700 text-xs text-slate-300">
                    {getInitials(userName)}
                  </AvatarFallback>
                </Avatar>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={8}>
              {userName}
            </TooltipContent>
          </Tooltip>
        </div>
      </nav>
    </TooltipProvider>
  )
}
