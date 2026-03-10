import type { SupabaseClient } from "@supabase/supabase-js"
import { jwtDecode } from "jwt-decode"

interface JwtClaims {
  organization_id?: string | null
}

/**
 * Gets the current user's tenant (organization) ID.
 *
 * Strategy:
 * 1. Decode the JWT access token to read `organization_id` claim
 *    (injected by the access-token hook).
 * 2. Fall back to querying `user_profiles` if the JWT claim is missing.
 *
 * Works with both server and client Supabase clients.
 */
export async function getTenantId(
  supabase: SupabaseClient,
  userId: string
): Promise<string | null> {
  // 1. Try JWT claim first (no DB roundtrip)
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (session?.access_token) {
      const claims = jwtDecode<JwtClaims>(session.access_token)
      if (claims.organization_id) {
        return claims.organization_id
      }
    }
  } catch {
    // JWT decode failed, fall through to DB query
  }

  // 2. Fallback: query user_profiles
  const { data } = await supabase
    .from("user_profiles")
    .select("organization_id")
    .eq("user_id", userId)
    .single()

  return data?.organization_id ?? null
}
