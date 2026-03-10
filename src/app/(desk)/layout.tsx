/**
 * Route group layout for the Desk workspace.
 * Minimal pass-through -- root layout already provides fonts and Toaster.
 */
export default function DeskGroupLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
