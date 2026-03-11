import { listEmailTemplates } from '@/lib/actions/admin-email-templates'
import { EmailTemplatesClient } from '@/components/admin/email-templates-client'

export const metadata = {
  title: 'Templates de E-mail | Admin | I9 Desk',
}

export default async function EmailTemplatesPage() {
  const templates = await listEmailTemplates()

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Templates de E-mail</h2>
      </div>
      <EmailTemplatesClient templates={templates} />
    </div>
  )
}
