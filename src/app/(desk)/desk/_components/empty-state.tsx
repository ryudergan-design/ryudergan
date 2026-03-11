'use client'

import { useEffect, useState } from 'react'
import { Ticket, Clock, CheckCircle2, BarChart3 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { createClient } from '@/lib/supabase/client'

import { useRouter } from 'next/navigation'

interface KPICounts {
  open: number
  awaiting: number
  resolvedToday: number
}

/**
 * Empty state shown when no ticket is selected.
 * Displays 3 KPI stat cards: Abertos, Pendentes, Resolvidos Hoje.
 */
export function EmptyState() {
  const router = useRouter()
  const [kpis, setKpis] = useState<KPICounts | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function fetchKPIs() {
      try {
        const supabase = createClient()

        // Get today's start in UTC
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const todayISO = today.toISOString()

        const [openRes, awaitingRes, resolvedRes] = await Promise.all([
          supabase
            .from('tickets')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'open'),

          supabase
            .from('tickets')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'awaiting_client'),

          supabase
            .from('tickets')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'resolved')
            .gte('updated_at', todayISO),
        ])

        if (!cancelled) {
          setKpis({
            open: openRes.count ?? 0,
            awaiting: awaitingRes.count ?? 0,
            resolvedToday: resolvedRes.count ?? 0,
          })
        }
      } catch (err) {
        console.error('[EmptyState] Failed to fetch KPIs:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchKPIs()
    return () => {
      cancelled = true
    }
  }, [])

  const cards = [
    {
      label: 'Abertos',
      value: kpis?.open ?? 0,
      icon: Ticket,
      color: 'text-green-500',
      href: '/desk/tickets?status=open'
    },
    {
      label: 'Pendentes',
      value: kpis?.awaiting ?? 0,
      icon: Clock,
      color: 'text-yellow-500',
      href: '/desk/tickets?status=awaiting_client'
    },
    {
      label: 'Resolvidos Hoje',
      value: kpis?.resolvedToday ?? 0,
      icon: CheckCircle2,
      color: 'text-purple-500',
      href: '/desk/tickets?status=resolved'
    },
  ]

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 p-8 bg-muted/5">
      <div className="text-center">
        <h2 className="font-sora text-2xl font-semibold text-foreground">
          Visão Geral do Desk
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Resumo da operação em tempo real
        </p>
      </div>

      <div className="grid w-full max-w-lg grid-cols-3 gap-4">
        {cards.map((card) => (
          <button 
            key={card.label} 
            onClick={() => router.push(card.href)}
            className="group"
          >
            <Card className="text-center transition-all hover:shadow-md hover:border-primary/50 hover:-translate-y-1">
              <CardHeader className="pb-2 pt-4">
                <card.icon className={`mx-auto h-5 w-5 ${card.color} transition-transform group-hover:scale-110`} />
              </CardHeader>
              <CardContent className="pb-4">
                {loading ? (
                  <Skeleton className="mx-auto h-8 w-12 rounded" />
                ) : (
                  <p className="text-3xl font-bold text-foreground">
                    {card.value}
                  </p>
                )}
                <CardTitle className="mt-1 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  {card.label}
                </CardTitle>
              </CardContent>
            </Card>
          </button>
        ))}
      </div>
      
      <p className="text-xs text-muted-foreground italic mt-4">
        Clique em um cartão para gerenciar os chamados específicos.
      </p>
    </div>
  )
}
