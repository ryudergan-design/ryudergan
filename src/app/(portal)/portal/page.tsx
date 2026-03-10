"use client"

import { Ticket } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/empty-state"
import { CardSkeleton } from "@/components/shared/page-skeleton"

export default function PortalPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Portal do Solicitante
        </h1>
        <p className="text-muted-foreground">
          Acompanhe seus chamados e encontre respostas na base de conhecimento.
        </p>
      </div>

      {/* Skeleton loading demo */}
      <section className="space-y-3">
        <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          Carregando...
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </section>

      {/* Empty state demo */}
      <section>
        <EmptyState
          icon={Ticket}
          title="Nenhum chamado encontrado"
          description="Voce ainda nao possui chamados abertos. Clique no botao acima para criar um novo."
          action={
            <Button
              onClick={() =>
                toast.success("Operacao realizada com sucesso!")
              }
            >
              Novo Chamado
            </Button>
          }
        />
      </section>
    </div>
  )
}
