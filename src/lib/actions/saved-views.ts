"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"
import { actionClient } from "@/lib/safe-action"
import { createClient } from "@/lib/supabase/server"
import { getTenantId } from "@/lib/get-tenant-id"
import type { SavedView, ViewFilter } from "@/types/views"

// ---------------------------------------------------------------------------
// Zod schema for ViewFilter
// ---------------------------------------------------------------------------

const viewFilterSchema = z.object({
  status: z.array(z.string()).optional(),
  priority: z.array(z.string()).optional(),
  assignedTo: z.array(z.string()).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  search: z.string().optional(),
})

// ---------------------------------------------------------------------------
// createView
// ---------------------------------------------------------------------------

export const createView = actionClient
  .schema(
    z.object({
      name: z.string().min(1, "Nome obrigatorio").max(100, "Nome muito longo"),
      filters: viewFilterSchema,
    })
  )
  .action(async ({ parsedInput: { name, filters } }) => {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) throw new Error("Nao autenticado")

    const tenantId = await getTenantId(supabase, user.id)
    if (!tenantId) throw new Error("Tenant nao encontrado")

    // Get next position
    const { count } = await supabase
      .from("saved_views")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)

    const { data, error } = await supabase
      .from("saved_views")
      .insert({
        user_id: user.id,
        tenant_id: tenantId,
        name,
        filters: filters as unknown as Record<string, unknown>,
        sort_by: "created_at",
        sort_order: "desc",
        position: (count ?? 0) + 1,
      })
      .select()
      .single()

    if (error) throw new Error(error.message)

    revalidatePath("/desk")
    return data as SavedView
  })

// ---------------------------------------------------------------------------
// renameView
// ---------------------------------------------------------------------------

export const renameView = actionClient
  .schema(
    z.object({
      id: z.string().uuid(),
      name: z.string().min(1, "Nome obrigatorio").max(100, "Nome muito longo"),
    })
  )
  .action(async ({ parsedInput: { id, name } }) => {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) throw new Error("Nao autenticado")

    const { error } = await supabase
      .from("saved_views")
      .update({ name, updated_at: new Date().toISOString() })
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) throw new Error(error.message)

    revalidatePath("/desk")
    return { success: true }
  })

// ---------------------------------------------------------------------------
// updateViewFilters
// ---------------------------------------------------------------------------

export const updateViewFilters = actionClient
  .schema(
    z.object({
      id: z.string().uuid(),
      filters: viewFilterSchema,
    })
  )
  .action(async ({ parsedInput: { id, filters } }) => {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) throw new Error("Nao autenticado")

    const { error } = await supabase
      .from("saved_views")
      .update({
        filters: filters as unknown as Record<string, unknown>,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) throw new Error(error.message)

    revalidatePath("/desk")
    return { success: true }
  })

// ---------------------------------------------------------------------------
// deleteView
// ---------------------------------------------------------------------------

export const deleteView = actionClient
  .schema(z.object({ id: z.string().uuid() }))
  .action(async ({ parsedInput: { id } }) => {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) throw new Error("Nao autenticado")

    const { error } = await supabase
      .from("saved_views")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) throw new Error(error.message)

    revalidatePath("/desk")
    return { success: true }
  })

// ---------------------------------------------------------------------------
// getSavedViews (query, not an action)
// ---------------------------------------------------------------------------

export async function getSavedViews(): Promise<SavedView[]> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from("saved_views")
    .select("*")
    .eq("user_id", user.id)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true })

  if (error) {
    console.error("[saved-views] getSavedViews error:", error.message)
    return []
  }

  return (data ?? []) as SavedView[]
}
