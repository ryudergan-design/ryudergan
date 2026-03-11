'use client'

import { useState } from 'react'
import {
  LayoutDashboard,
  Ticket,
  BookOpen,
  BarChart3,
  Settings,
  ChevronRight,
  ChevronLeft,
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
  { id: 'knowledge', label: 'Base de Conhecimento', icon: BookOpen },
  { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
]

const bottomItems = [
  { id: 'settings', label: 'Configurações', icon: Settings },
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
 * Expandable to show labels.
 */
export function IconSidebar({
  selectedView,
  onSelectView,
  userName,
  userAvatar,
}: IconSidebarProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <TooltipProvider delayDuration={200}>
      <nav 
        className={cn(
          "flex h-full flex-col items-center bg-slate-900 py-4 transition-all duration-300 ease-in-out border-r border-slate-800",
          isExpanded ? "w-[240px] items-start px-3" : "w-[60px] items-center"
        )}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className={cn(
            "mb-6 flex h-8 w-8 items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-colors",
            isExpanded && "self-end"
          )}
        >
          {isExpanded ? (
            <ChevronLeft className="h-5 w-5" />
          ) : (
            <ChevronRight className="h-5 w-5" />
          )}
        </button>

        {/* Top icons */}
        <div className={cn("flex flex-col gap-1 w-full", isExpanded ? "items-start" : "items-center")}>
          {topItems.map((item) => {
            const isActive = selectedView === item.id
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onSelectView(item.id)}
                    className={cn(
                      'relative flex h-10 items-center rounded-md transition-all duration-200 w-full',
                      isExpanded ? 'px-3 gap-3' : 'justify-center w-10',
                      isActive
                        ? 'bg-slate-800 text-blue-400'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-blue-500" />
                    )}
                    <item.icon className="h-5 w-5 flex-shrink-0" />
                    {isExpanded && (
                      <span className="text-sm font-medium overflow-hidden whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </button>
                </TooltipTrigger>
                {!isExpanded && (
                  <TooltipContent side="right" sideOffset={8}>
                    {item.label}
                  </TooltipContent>
                )}
              </Tooltip>
            )
          })}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Bottom icons */}
        <div className={cn("flex flex-col gap-1 w-full mt-auto", isExpanded ? "items-start" : "items-center")}>
          {bottomItems.map((item) => {
            const isActive = selectedView === item.id
            return (
              <Tooltip key={item.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => onSelectView(item.id)}
                    className={cn(
                      'relative flex h-10 items-center rounded-md transition-all duration-200 w-full',
                      isExpanded ? 'px-3 gap-3' : 'justify-center w-10',
                      isActive
                        ? 'bg-slate-800 text-blue-400'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-blue-500" />
                    )}
                    <item.icon className="h-5 w-5 flex-shrink-0" />
                    {isExpanded && (
                      <span className="text-sm font-medium overflow-hidden whitespace-nowrap">
                        {item.label}
                      </span>
                    )}
                  </button>
                </TooltipTrigger>
                {!isExpanded && (
                  <TooltipContent side="right" sideOffset={8}>
                    {item.label}
                  </TooltipContent>
                )}
              </Tooltip>
            )
          })}

          {/* User avatar area */}
          <div className={cn(
            "mt-2 flex items-center w-full rounded-md transition-all",
            isExpanded ? "px-2 py-2 gap-3 hover:bg-slate-800 cursor-pointer" : "justify-center"
          )}>
            <Avatar className="h-8 w-8 flex-shrink-0">
              {userAvatar && <AvatarImage src={userAvatar} alt={userName} />}
              <AvatarFallback className="bg-slate-700 text-xs text-slate-300">
                {getInitials(userName)}
              </AvatarFallback>
            </Avatar>
            {isExpanded && (
              <div className="flex flex-col min-w-0 overflow-hidden">
                <span className="text-xs font-medium text-slate-200 truncate">{userName}</span>
                <span className="text-[10px] text-slate-500 truncate">Atendente</span>
              </div>
            )}
          </div>
        </div>
      </nav>
    </TooltipProvider>
  )
}
