'use client'

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from '@/components/ui/resizable'
import { IconSidebar } from './icon-sidebar'
import { Topbar } from './topbar'
import { ViewsPanel } from './views-panel'
import { TicketList } from './ticket-list'
import { TicketDetail } from './ticket-detail'
import { CreateTicketModal } from './create-ticket-modal'
import { EmptyState } from './empty-state'
import { CommandPalette } from '@/components/search/command-palette'
import { useCommandPalette } from '@/hooks/use-command-palette'

interface DeskShellProps {
  userId: string
  userEmail: string
  userName: string
  userAvatar: string | null
  children: React.ReactNode
}

/**
 * 4-column resizable desk workspace shell.
 *
 * Layout: [IconSidebar (fixed)] [ViewsPanel | TicketList | DetailArea]
 * The topbar sits above the panel group.
 */
export function DeskShell({
  userId,
  userEmail,
  userName,
  userAvatar,
  children,
}: DeskShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  
  // Initialize view based on URL
  const [selectedView, setSelectedView] = useState(() => {
    if (pathname?.startsWith('/desk/knowledge')) return 'knowledge'
    if (pathname?.startsWith('/desk/tickets')) return 'tickets'
    if (pathname?.startsWith('/desk/dashboard')) return 'dashboard'
    return 'all' // Desk Home
  })
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const { open: paletteOpen, setOpen: setPaletteOpen } = useCommandPalette()

  // Sync selectedView with pathname
  useEffect(() => {
    if (pathname?.startsWith('/desk/knowledge')) {
      setSelectedView('knowledge')
    } else if (pathname?.startsWith('/desk/tickets')) {
      setSelectedView('tickets')
    } else if (pathname?.startsWith('/desk/dashboard')) {
      setSelectedView('dashboard')
    } else if (pathname === '/desk') {
      setSelectedView('all')
    }
  }, [pathname])

  const handleSelectView = (view: string) => {
    setSelectedView(view)
    switch (view) {
      case 'knowledge':
        router.push('/desk/knowledge')
        break
      case 'tickets':
        router.push('/desk/tickets')
        break
      case 'dashboard':
        router.push('/desk/dashboard')
        break
      case 'all':
        router.push('/desk')
        break
    }
  }

  // Determine if we should show the 3-panel ticket layout or the children
  // ONLY for the dedicated tickets route
  const isTicketsView = pathname?.startsWith('/desk/tickets')

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Fixed-width icon sidebar */}
      <IconSidebar
        selectedView={selectedView}
        onSelectView={handleSelectView}
        userName={userName}
        userAvatar={userAvatar}
      />

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <Topbar
          userName={userName}
          userAvatar={userAvatar}
          onNewTicket={() => setShowCreateModal(true)}
          onSearchOpen={() => setPaletteOpen(true)}
        />

        {isTicketsView ? (
          /* Resizable 3-panel layout for tickets with NO maxSize constraints */
          <ResizablePanelGroup 
            direction="horizontal" 
            className="flex-1"
          >
            {/* Panel 1: Views */}
            <ResizablePanel defaultSize={15} minSize={0}>
              <ViewsPanel
                userId={userId}
                selectedView={selectedView}
                onSelectView={setSelectedView}
              />
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Panel 2: Ticket list - Completely free to expand */}
            <ResizablePanel defaultSize={35} minSize={0}>
              <TicketList
                userId={userId}
                selectedView={selectedView}
                selectedTicketId={selectedTicketId}
                onSelectTicket={setSelectedTicketId}
              />
            </ResizablePanel>

            <ResizableHandle withHandle />

            {/* Panel 3: Detail / Empty state */}
            <ResizablePanel defaultSize={50} minSize={0}>
              <div className="h-full overflow-auto">
                {selectedTicketId ? (
                  <TicketDetail ticketId={selectedTicketId} />
                ) : (
                  <div className="h-full">
                    {children}
                  </div>
                )}
              </div>
            </ResizablePanel>
          </ResizablePanelGroup>
        ) : (
          /* Full-width content for other pages (KB, Settings, etc.) */
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        )}
      </div>

      {/* Create ticket modal */}
      <CreateTicketModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onCreated={(ticketId) => {
          setSelectedTicketId(ticketId)
          setShowCreateModal(false)
        }}
      />

      {/* Global search command palette (Ctrl+K) */}
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </div>
  )
}
