import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DeskShell } from './_components/desk-shell'

/**
 * Desk layout -- fetches the current user and renders the shell.
 * Redirects to /login if not authenticated.
 */
export default async function DeskLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // Fetch user profile for display name and avatar
  const { data: profile } = await supabase
    .from('user_profiles')
    .select('full_name, avatar_url')
    .eq('user_id', user.id)
    .single()

  return (
    <DeskShell
      userId={user.id}
      userEmail={user.email ?? ''}
      userName={profile?.full_name ?? user.email ?? ''}
      userAvatar={profile?.avatar_url ?? null}
    >
      {children}
    </DeskShell>
  )
}
