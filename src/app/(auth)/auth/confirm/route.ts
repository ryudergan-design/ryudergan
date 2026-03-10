import { NextResponse, type NextRequest } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

/**
 * PKCE callback route handler.
 *
 * Handles token exchange for magic link and password reset flows.
 * After Supabase sends the email, the user clicks a link that redirects here
 * with token_hash and type query parameters.
 *
 * - Magic link (type=magiclink): exchanges token, redirects to / (middleware handles role routing)
 * - Password reset (type=recovery): exchanges token, redirects to /conta?update-password=true
 * - Error: redirects to /login?error=link-invalido
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = searchParams.get('next') ?? '/'

  // Build redirect URL helper
  const redirectTo = (path: string) => {
    const url = request.nextUrl.clone()
    url.pathname = path
    url.search = ''
    return url
  }

  if (token_hash && type) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type,
    })

    if (!error) {
      // Recovery flow: redirect to account page with password update flag
      if (type === 'recovery') {
        const url = request.nextUrl.clone()
        url.pathname = '/conta'
        url.search = '?update-password=true'
        return NextResponse.redirect(url)
      }

      // Other flows (magic link): redirect to next URL or root
      return NextResponse.redirect(redirectTo(next))
    }
  }

  // Error or missing params: redirect to login with error
  const errorUrl = request.nextUrl.clone()
  errorUrl.pathname = '/login'
  errorUrl.search = '?error=link-invalido'
  return NextResponse.redirect(errorUrl)
}
