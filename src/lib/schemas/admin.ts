import { z } from "zod";

export const departmentSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(100),
  description: z.string().optional().nullable(),
  color: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Cor inválida").optional().nullable(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Nome é obrigatório").max(100),
  description: z.string().optional().nullable(),
  department_id: z.string().uuid("Departamento inválido").optional().nullable(),
  color: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Cor inválida").optional().nullable(),
});

export type DepartmentFormData = z.infer<typeof departmentSchema>;
export type CategoryFormData = z.infer<typeof categorySchema>;
