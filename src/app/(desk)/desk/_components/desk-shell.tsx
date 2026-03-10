'use client'

import { useState } from 'react'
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
  userName,
  userAvatar,
}: DeskShellProps) {
  const [selectedView, setSelectedView] = useState('all')
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const { open: paletteOpen, setOpen: setPaletteOpen } = useCommandPalette()

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background">
      {/* Fixed-width icon sidebar */}
      <IconSidebar
        selectedView={selectedView}
        onSelectView={setSelectedView}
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

        {/* Resizable 3-panel layout */}
        <ResizablePanelGroup direction="horizontal" className="flex-1">
          {/* Panel 1: Views */}
          <ResizablePanel defaultSize={15} minSize={10} maxSize={25}>
            <ViewsPanel
              userId={userId}
              selectedView={selectedView}
              onSelectView={setSelectedView}
            />
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Panel 2: Ticket list */}
          <ResizablePanel defaultSize={25} minSize={15} maxSize={40}>
            <TicketList
              userId={userId}
              selectedView={selectedView}
              selectedTicketId={selectedTicketId}
              onSelectTicket={setSelectedTicketId}
            />
          </ResizablePanel>

          <ResizableHandle withHandle />

          {/* Panel 3: Detail / Empty state */}
          <ResizablePanel defaultSize={60}>
            <div className="h-full overflow-auto">
              {selectedTicketId ? (
                <TicketDetail ticketId={selectedTicketId} />
              ) : (
                <EmptyState />
              )}
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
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
