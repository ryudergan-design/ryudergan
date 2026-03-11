import { Ticket } from 'lucide-react'

/**
 * Ticket list page placeholder.
 * Shown in the 3rd panel when no specific ticket is selected.
 */
export default function TicketsPage() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center bg-muted/5">
      <div className="rounded-full bg-primary/10 p-4">
        <Ticket className="h-8 w-8 text-primary" />
      </div>
      <div className="max-w-[300px] space-y-1">
        <h3 className="font-semibold text-lg">Gerenciamento de Chamados</h3>
        <p className="text-sm text-muted-foreground">
          Selecione um chamado na lista à esquerda para visualizar todos os detalhes e o histórico de interações.
        </p>
      </div>
    </div>
  )
}
