import { SlaPolicyForm } from '@/components/admin/sla-policy-form'

export default function NewSlaPage() {
  return (
    <div className="container max-w-4xl py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Nova Política SLA</h1>
        <p className="text-muted-foreground">
          Crie uma nova política de níveis de serviço para sua organização.
        </p>
      </div>

      <div className="rounded-md border p-6">
        <SlaPolicyForm />
      </div>
    </div>
  )
}
