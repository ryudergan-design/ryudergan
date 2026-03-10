import 'server-only'
import { createClient } from '@supabase/supabase-js'

/**
 * Creates a Supabase client with service_role key for admin operations.
 *
 * This client bypasses RLS and has full access to auth.admin.* methods.
 * Used for: user management (createUser, updateUserById), audit log inserts,
 * and any operation requiring elevated privileges.
 *
 * NEVER expose this client to the browser -- the 'server-only' import
 * ensures it cannot be included in client bundles.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error(
      'Admin client not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local'
    )
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })
}
