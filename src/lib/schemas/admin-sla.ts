import { z } from 'zod'

export const priorityTimesSchema = z.object({
  urgent: z.object({
    response_minutes: z.number().min(1, 'Mínimo 1 minuto'),
    resolution_minutes: z.number().min(1, 'Mínimo 1 minuto'),
  }),
  high: z.object({
    response_minutes: z.number().min(1, 'Mínimo 1 minuto'),
    resolution_minutes: z.number().min(1, 'Mínimo 1 minuto'),
  }),
  medium: z.object({
    response_minutes: z.number().min(1, 'Mínimo 1 minuto'),
    resolution_minutes: z.number().min(1, 'Mínimo 1 minuto'),
  }),
  low: z.object({
    response_minutes: z.number().min(1, 'Mínimo 1 minuto'),
    resolution_minutes: z.number().min(1, 'Mínimo 1 minuto'),
  }),
})

export const createSlaPolicySchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(100, 'Máximo 100 caracteres'),
  description: z.string().optional(),
  priority_times: priorityTimesSchema,
})

export const updateSlaPolicySchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Nome é obrigatório').max(100, 'Máximo 100 caracteres').optional(),
  description: z.string().optional(),
  priority_times: priorityTimesSchema.optional(),
})

export const businessHoursSchema = z.object({
  start_hour: z.number().min(0).max(23),
  start_minute: z.number().min(0).max(59),
  end_hour: z.number().min(0).max(23),
  end_minute: z.number().min(0).max(59),
  working_days: z.array(z.number().min(0).max(6)),
  timezone: z.string().min(1, 'Timezone é obrigatório'),
})

export type PriorityTimesInput = z.infer<typeof priorityTimesSchema>
export type CreateSlaPolicyInput = z.infer<typeof createSlaPolicySchema>
export type UpdateSlaPolicyInput = z.infer<typeof updateSlaPolicySchema>
export type BusinessHoursInput = z.infer<typeof businessHoursSchema>
