"use client"

import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { TICKET_STATUSES } from "@/types/tickets"
import type { TicketStatus } from "@/types/tickets"

interface TicketCardProps {
  id: string
  title: string
  status: TicketStatus
  created_at: string
  category?: {
    name: string
    color: string | null
  } | null
}

export function TicketCard({ id, title, status, created_at, category }: TicketCardProps) {
  const statusInfo = TICKET_STATUSES.find((s) => s.value === status)

  return (
    <Link href={`/portal/tickets/${id}`} className="block">
      <Card className="hover:shadow-md transition-shadow bg-[#041F2E]/40 backdrop-blur-sm border-white/5 hover:border-[#03DDDD]/20">
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2 min-w-0">
              <h3 className="font-semibold text-[#E8F4FF] truncate">{title}</h3>
              <div className="flex items-center gap-2 text-xs text-[#E8F4FF]/50">
                {category && (
                  <span 
                    className="px-1.5 py-0.5 rounded-sm"
                    style={{ 
                      backgroundColor: category.color || "rgba(3,221,221,0.1)",
                      color: category.color ? "white" : "#03DDDD"
                    }}
                  >
                    {category.name}
                  </span>
                )}
                <span>
                  {formatDistanceToNow(new Date(created_at), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </span>
              </div>
            </div>
            <Badge 
              className={`${statusInfo?.color || "bg-gray-500"} text-white border-none text-[10px] h-5`}
            >
              {statusInfo?.label || status}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
