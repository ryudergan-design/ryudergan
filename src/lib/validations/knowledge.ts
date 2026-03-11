import { z } from 'zod'

export const createArticleSchema = z.object({
  title: z.string().min(1, 'Título é obrigatório'),
  content: z.string().default(''),
  category_id: z.string().uuid().optional().nullable(),
  source_ticket_id: z.string().uuid().optional().nullable(),
})

export const updateArticleSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1, 'Título não pode estar vazio').optional(),
  content: z.string().optional(),
  category_id: z.string().uuid().optional().nullable(),
  status: z.enum(['draft', 'published']).optional(),
})

export const createFromTicketSchema = z.object({
  ticketId: z.string().uuid(),
})

export const searchArticlesSchema = z.object({
  query: z.string().min(1, 'Digite algo para buscar'),
  status: z.enum(['draft', 'published']).optional(),
})

export type CreateArticleInput = z.infer<typeof createArticleSchema>
export type UpdateArticleInput = z.infer<typeof updateArticleSchema>
