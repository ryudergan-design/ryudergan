import { listNotificationSettings } from '@/lib/actions/admin-notifications'
import { NotificationSettingsMatrix } from '@/components/admin/notification-settings-matrix'

export const metadata = {
  title: 'ConfiguraÃ§Ãµes de NotificaÃ§Ã£o | Admin',
  description: 'Gerencie quais eventos disparam notificaÃ§Ãµes de email e no aplicativo.',
}

export default async function NotificationsSettingsPage() {
  const settings = await listNotificationSettings()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">ConfiguraÃ§Ãµes de NotificaÃ§Ã£o</h1>
        <p className="text-muted-foreground">
          Gerencie quais eventos disparam notificaÃ§Ãµes de email e no aplicativo para toda a organizaÃ§Ã£o.
        </p>
      </div>

      <NotificationSettingsMatrix initialSettings={settings} />
    </div>
  )
}
