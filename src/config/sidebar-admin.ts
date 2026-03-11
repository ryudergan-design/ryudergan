import {
  Building2,
  Users,
  Tag,
  Shield,
  Clock,
  FileText,
  Bell,
  LayoutDashboard
} from 'lucide-react'

export const adminSidebarItems = [
  {
    title: 'Dashboard',
    href: '/admin',
    icon: LayoutDashboard
  },
  {
    title: 'Usuários',
    href: '/admin/users',
    icon: Users
  },
  {
    title: 'Departamentos & Categorias',
    href: '/admin/departments',
    icon: Tag
  },
  {
    title: 'SLA',
    href: '/admin/sla',
    icon: Shield
  },
  {
    title: 'Horário Comercial',
    href: '/admin/business-hours',
    icon: Clock
  },
  {
    title: 'Templates',
    href: '/admin/templates',
    icon: FileText
  },
  {
    title: 'Notificações',
    href: '/admin/notifications',
    icon: Bell
  }
]
