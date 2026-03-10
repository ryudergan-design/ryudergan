/**
 * Ticket list page -- renders within the desk layout.
 *
 * This page is served at /desk/tickets and shows the ticket queue.
 * Most of the heavy lifting happens inside the DeskShell's TicketList
 * component. This page exists so Next.js can route to it correctly
 * and so search params are available for filter-based navigation.
 */
export default function TicketsPage() {
  // The DeskShell renders the full 4-column layout including TicketList.
  // This page acts as the default content for the desk route group.
  // URL search params are read by useTicketFilters() in client components.
  return null
}
