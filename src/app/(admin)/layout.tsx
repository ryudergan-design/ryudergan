import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar'
import { AdminSidebar } from '@/components/admin/admin-sidebar'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-svh w-full bg-slate-950">
        <AdminSidebar />
        <SidebarInset className="flex flex-col flex-1 bg-transparent overflow-hidden">
          {children}
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
