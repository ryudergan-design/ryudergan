import { createClient } from '@/lib/supabase/server'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Building2, Users, Tag, Shield, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  // Get counts for dashboard cards
  // Note: RLS handles tenant isolation
  const responses = await Promise.all([
    supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
    supabase.from('departments').select('*', { count: 'exact', head: true }),
    supabase.from('categories').select('*', { count: 'exact', head: true }),
    supabase.from('sla_policies').select('*', { count: 'exact', head: true }),
  ])

  const usersCount = responses[0].count
  const deptsCount = responses[1].count
  const catsCount = responses[2].count
  const slaCount = responses[3].count

  const stats = [
    {
      label: 'Usuários',
      value: usersCount || 0,
      icon: Users,
      description: 'Total de membros na organização',
      color: 'text-blue-600',
    },
    {
      label: 'Departamentos',
      value: deptsCount || 0,
      icon: Building2,
      description: 'Estruturas de atendimento',
      color: 'text-indigo-600',
    },
    {
      label: 'Categorias',
      value: catsCount || 0,
      icon: Tag,
      description: 'Classificações de tickets',
      color: 'text-emerald-600',
    },
    {
      label: 'Políticas SLA',
      value: slaCount || 0,
      icon: Shield,
      description: 'Acordos de nível de serviço',
      color: 'text-orange-600',
    },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Dashboard Administrativo</h2>
        <p className="text-muted-foreground">
          Visão geral da sua organização e configurações do sistema.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.label}
              </CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Acesso Rápido</CardTitle>
            <CardDescription>Atalhos para as funções mais utilizadas.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button asChild variant="outline">
              <Link href="/admin/users">Gerenciar Usuários</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/departments">Configurar Departamentos</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/sla">Definir SLAs</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ir para o Desk</CardTitle>
            <CardDescription>Voltar para a interface de atendimento de tickets.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/desk">
                Acessar Atendimento <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
