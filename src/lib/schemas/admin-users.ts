import { z } from "zod";

export const createUserSchema = z.object({
  email: z.string().email("Email inválido"),
  full_name: z.string().min(1, "Nome é obrigatório").max(100, "Nome muito longo"),
  role: z.enum(["admin", "atendente", "solicitante"]),
  department_id: z.string().uuid("Departamento inválido").optional().nullable(),
  creation_mode: z.enum(["invite", "direct"]),
  temp_password: z.string().min(8, "Senha temporária deve ter no mínimo 8 caracteres").optional(),
}).refine((data) => {
  if (data.creation_mode === 'direct' && !data.temp_password) {
    return false;
  }
  return true;
}, {
  message: "Senha temporária é obrigatória na criação direta",
  path: ["temp_password"],
});

export const updateUserSchema = z.object({
  user_id: z.string().uuid(),
  full_name: z.string().min(1, "Nome é obrigatório").max(100).optional(),
  role: z.enum(["admin", "atendente", "solicitante"]).optional(),
  department_id: z.string().uuid("Departamento inválido").nullable().optional(),
});

export const toggleActiveSchema = z.object({
  user_id: z.string().uuid(),
  is_active: z.boolean(),
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;
