"use server"

import { z } from "zod"
import { revalidatePath } from "next/cache"
import { actionClient } from "@/lib/safe-action"
import { createClient } from "@/lib/supabase/server"
import { ensureAgent } from "./utils"

// ---------------------------------------------------------------------------
// Shared schemas
// ---------------------------------------------------------------------------

const ticketIdsSchema = z.array(z.string().uuid()).min(1).max(100)

const statusSchema = z.enum([
  "open",
  "in_progress",
  "awaiting_client",
  "resolved",
  "closed",
])

const prioritySchema = z.enum(["low", "medium", "high", "urgent"])

const viewFilterSchema = z.object({
  status: z.array(z.string()).optional(),
  priority: z.array(z.string()).optional(),
  assignedTo: z.array(z.string()).optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  search: z.string().optional(),
})

// ---------------------------------------------------------------------------
// bulkUpdateStatus
// ---------------------------------------------------------------------------

export const bulkUpdateStatus = actionClient
  .schema(
    z.object({
      ticketIds: ticketIdsSchema,
      status: statusSchema,
    })
  )
  .action(async ({ parsedInput: { ticketIds, status } }) => {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) throw new Error("Não autenticado")

    // Verificar se é atendente
    await ensureAgent(supabase, user.id)

    const { error, count } = await supabase
      .from("tickets")
      .update({ status, updated_at: new Date().toISOString() })
      .in("id", ticketIds)

    if (error) throw new Error(error.message)

    revalidatePath("/desk")
    return { updated: count ?? ticketIds.length }
  })

// ---------------------------------------------------------------------------
// bulkUpdateAssignee
// ---------------------------------------------------------------------------

export const bulkUpdateAssignee = actionClient
  .schema(
    z.object({
      ticketIds: ticketIdsSchema,
      assignedTo: z.string().uuid(),
    })
  )
  .action(async ({ parsedInput: { ticketIds, assignedTo } }) => {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) throw new Error("Não autenticado")

    // Verificar se é atendente
    await ensureAgent(supabase, user.id)

    const { error, count } = await supabase
      .from("tickets")
      .update({ assigned_to: assignedTo, updated_at: new Date().toISOString() })
      .in("id", ticketIds)

    if (error) throw new Error(error.message)

    revalidatePath("/desk")
    return { updated: count ?? ticketIds.length }
  })

// ---------------------------------------------------------------------------
// bulkUpdatePriority
// ---------------------------------------------------------------------------

export const bulkUpdatePriority = actionClient
  .schema(
    z.object({
      ticketIds: ticketIdsSchema,
      priority: prioritySchema,
    })
  )
  .action(async ({ parsedInput: { ticketIds, priority } }) => {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) throw new Error("Não autenticado")

    // Verificar se é atendente
    await ensureAgent(supabase, user.id)

    const { error, count } = await supabase
      .from("tickets")
      .update({ priority, updated_at: new Date().toISOString() })
      .in("id", ticketIds)

    if (error) throw new Error(error.message)

    revalidatePath("/desk")
    return { updated: count ?? ticketIds.length }
  })

// ---------------------------------------------------------------------------
// bulkUpdateByFilter (for "select all in view")
// ---------------------------------------------------------------------------

export const bulkUpdateByFilter = actionClient
  .schema(
    z.object({
      filters: viewFilterSchema,
      update: z
        .object({
          status: statusSchema.optional(),
          assigned_to: z.string().uuid().optional(),
          priority: prioritySchema.optional(),
        })
        .refine((obj) => Object.keys(obj).length > 0, {
          message: "At least one field required",
        }),
    })
  )
  .action(async ({ parsedInput: { filters, update } }) => {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) throw new Error("Não autenticado")

    // Verificar se é atendente
    await ensureAgent(supabase, user.id)

    let query = supabase
      .from("tickets")
      .update({ ...update, updated_at: new Date().toISOString() })

    if (filters.status && filters.status.length > 0) {
      query = query.in("status", filters.status)
    }
    if (filters.priority && filters.priority.length > 0) {
      query = query.in("priority", filters.priority)
    }
    if (filters.assignedTo && filters.assignedTo.length > 0) {
      query = query.in("assigned_to", filters.assignedTo)
    }
    if (filters.dateFrom) {
      query = query.gte("created_at", filters.dateFrom)
    }
    if (filters.dateTo) {
      query = query.lte("created_at", filters.dateTo)
    }
    if (filters.search) {
      query = query.ilike("title", `%${filters.search}%`)
    }

    const { error, count } = await query

    if (error) throw new Error(error.message)

    revalidatePath("/desk")
    return { updated: count ?? 0 }
  })
