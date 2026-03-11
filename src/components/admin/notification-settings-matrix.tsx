'use client'

import { useState } from 'react'
import { Switch } from '@/components/ui/switch'
import { updateNotificationSetting } from '@/lib/actions/admin-notifications'
import { toast } from 'sonner'

interface NotificationSetting {
  id: string
  event_type: string
  email_enabled: boolean
  in_app_enabled: boolean
}

interface NotificationSettingsMatrixProps {
  initialSettings: NotificationSetting[]
}

const EVENT_LABELS: Record<string, string> = {
  ticket_created: 'Ticket Criado',
  ticket_assigned: 'Ticket AtribuÃdo',
  ticket_replied: 'Nova Resposta',
  ticket_resolved: 'Ticket Resolvido',
  sla_warning: 'Aviso SLA',
  sla_breached: 'SLA Estourado',
}

export function NotificationSettingsMatrix({ initialSettings }: NotificationSettingsMatrixProps) {
  const [settings, setSettings] = useState<NotificationSetting[]>(initialSettings)

  const handleToggle = async (id: string, field: 'email_enabled' | 'in_app_enabled', value: boolean) => {
    // Optimistic update
    const previousSettings = [...settings]
    setSettings(prev =>
      prev.map(s => (s.id === id ? { ...s, [field]: value } : s))
    )

    const result = await updateNotificationSetting({ id, field, value })

    if (result?.serverError) {
      toast.error('Erro ao salvar configuração')
      // Rollback
      setSettings(previousSettings)
    }
  }

  // Sort settings to match labels order if possible or just use labels list to iterate
  const sortedSettings = Object.keys(EVENT_LABELS).map(type => 
    settings.find(s => s.event_type === type)
  ).filter(Boolean) as NotificationSetting[]

  return (
    <div className="border rounded-lg overflow-hidden bg-background">
      {/* Header */}
      <div className="grid grid-cols-3 bg-muted/50 p-4 font-medium text-muted-foreground border-b">
        <div>Evento</div>
        <div className="text-center">Email</div>
        <div className="text-center">In-App</div>
      </div>

      {/* Rows */}
      <div className="divide-y">
        {sortedSettings.map((setting) => (
          <div key={setting.id} className="grid grid-cols-3 p-4 items-center hover:bg-muted/5">
            <div className="font-medium text-foreground">
              {EVENT_LABELS[setting.event_type] || setting.event_type}
            </div>
            
            <div className="flex justify-center">
              <Switch
                checked={setting.email_enabled}
                onCheckedChange={(checked) => handleToggle(setting.id, 'email_enabled', checked)}
              />
            </div>
            
            <div className="flex justify-center">
              <Switch
                checked={setting.in_app_enabled}
                onCheckedChange={(checked) => handleToggle(setting.id, 'in_app_enabled', checked)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
