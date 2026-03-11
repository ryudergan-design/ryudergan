import { getBusinessHours } from '@/lib/actions/admin-business-hours'
import { BusinessHoursForm } from '@/components/admin/business-hours-form'

export default async function BusinessHoursPage() {
  const businessHours = await getBusinessHours()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Horário de Funcionamento</h1>
        <p className="text-muted-foreground">
          Defina os horários em que o suporte está ativo para o cálculo correto dos SLAs.
        </p>
      </div>

      <div className="border rounded-lg p-6 bg-card">
        <BusinessHoursForm initialData={businessHours} />
      </div>
    </div>
  )
}
