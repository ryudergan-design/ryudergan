import { NextResponse, type NextRequest } from 'next/server'
import { jwtDecode } from 'jwt-decode'
import { updateSession } from '@/lib/supabase/middleware'
import type { UserRole } from '@/types/database'

interface JwtClaims {
  user_role?: UserRole | null
  organization_id?: string | null
}

/**
 * Public routes that bypass authentication checks.
 * Matched by prefix (startsWith).
 */
const PUBLIC_ROUTES = ['/login', '/auth/confirm']

/**
 * Static asset prefixes/extensions that bypass middleware entirely.
 * These are also handled by the matcher config, but kept here as a safety net.
 */
const STATIC_PREFIXES = ['/_next', '/favicon.ico']
const STATIC_EXTENSIONS = [
  '.svg',
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.webp',
  '.ico',
]

function isStaticRoute(pathname: string): boolean {
  return (
    STATIC_PREFIXES.some((prefix) => pathname.startsWith(prefix)) ||
    STATIC_EXTENSIONS.some((ext) => pathname.endsWith(ext))
  )
}

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route + '/')
  )
}

/**
 * Returns the home path for a given user role.
 */
function getRoleHomePath(role: UserRole | null): string {
  switch (role) {
    case 'admin':
    case 'atendente':
    case 'solicitante':
      return '/desk'
    default:
      return '/aguardando-configuracao'
  }
}

/**
 * Checks if a given pathname is allowed for a user role.
 * - admin: can access everything
 * - atendente: /desk, /portal, /conta
 * - solicitante: /portal, /conta
 * - null (no role): /aguardando-configuracao only
 */
function isRouteAllowedForRole(
  pathname: string,
  role: UserRole | null
): boolean {
  // /conta is accessible by all authenticated users
  if (pathname === '/conta' || pathname.startsWith('/conta/')) {
    return role !== null
  }

  // /aguardando-configuracao is only for users without a role
  if (
    pathname === '/aguardando-configuracao' ||
    pathname.startsWith('/aguardando-configuracao/')
  ) {
    return role === null
  }

  switch (role) {
    case 'admin':
      return true
    case 'atendente':
      return (
        pathname.startsWith('/desk') ||
        pathname.startsWith('/portal') ||
        pathname.startsWith('/dashboard-do-dia') ||
        pathname === '/'
      )
    case 'solicitante':
      return pathname.startsWith('/desk') || pathname.startsWith('/portal') || pathname === '/'
    default:
      // No role: only /aguardando-configuracao (handled above)
      return false
  }
}

/**
 * Extracts the user_role from the JWT access token in Supabase auth cookies.
 * Falls back to using supabase.auth.getSession() if cookie parsing fails.
 */
async function getUserRole(
  request: NextRequest,
  supabase: NonNullable<Awaited<ReturnType<typeof updateSession>>['supabase']>
): Promise<UserRole | null> {
  // Try to get role from the session JWT (safe because getUser() already validated)
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (session?.access_token) {
      const claims = jwtDecode<JwtClaims>(session.access_token)
      return claims.user_role ?? null
    }
  } catch {
    // JWT decode failed, role stays null
  }

  return null
}

/**
 * Checks if the request has an expired session cookie.
 * Used to show "session expired" message vs first-time visitor.
 */
function hasSessionCookie(request: NextRequest): boolean {
  return request.cookies.getAll().some((c) => c.name.startsWith('sb-'))
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. Skip static assets
  if (isStaticRoute(pathname)) {
    return NextResponse.next()
  }

  // 2. Session refresh — runs on every request
  const { supabase, user, supabaseResponse } = await updateSession(request)

  // 2b. Supabase not configured — allow all routes (dev mode without DB)
  if (!supabase) {
    return NextResponse.next()
  }

  // 3. Public routes bypass protection
  if (isPublicRoute(pathname)) {
    // If authenticated user visits /login, redirect to their role home
    if (user && pathname === '/login') {
      const role = await getUserRole(request, supabase)
      const url = request.nextUrl.clone()
      url.pathname = getRoleHomePath(role)
      url.search = ''
      return NextResponse.redirect(url)
    }
    return supabaseResponse
  }

  // 4. Unauthenticated user on protected route — redirect to login
  if (!user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('returnTo', encodeURIComponent(pathname))

    // Add expired=true if user had a session cookie (not a first-time visitor)
    if (hasSessionCookie(request)) {
      url.searchParams.set('expired', 'true')
    }

    return NextResponse.redirect(url)
  }

  // 5. Authenticated user — enforce role-based routing
  const role = await getUserRole(request, supabase)

  // Root path redirects to role home
  if (pathname === '/') {
    const url = request.nextUrl.clone()
    url.pathname = getRoleHomePath(role)
    return NextResponse.redirect(url)
  }

  // User without role — redirect to waiting page
  if (role === null && pathname !== '/aguardando-configuracao') {
    const url = request.nextUrl.clone()
    url.pathname = '/aguardando-configuracao'
    return NextResponse.redirect(url)
  }

  // User with role on wrong route — silent redirect to role home
  if (!isRouteAllowedForRole(pathname, role)) {
    const url = request.nextUrl.clone()
    url.pathname = getRoleHomePath(role)
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
