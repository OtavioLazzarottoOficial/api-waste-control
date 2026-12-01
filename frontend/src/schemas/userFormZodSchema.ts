import z from "zod";

export enum Roles {
  EMPLOYEE = "EMPLOYEE",
  ADMIN = "ADMIN",
}

export const userFormZodSchema = z.object({
  name: z.string().min(2, "O nome deve conter no mínimo 2 caracteres!").max(200).refine((value) => value.trim().length > 0, "Informe o nome."),
  email: z.email("Email inválido!"),
  password: z.string().min(6, "A senha deve conter no mínimo 6 caracteres!").max(100).refine((value) => new TextEncoder().encode(value).length <= 72, "A senha deve ter no máximo 72 bytes."),
  created_at: z.string().optional(),
  updated_at: z.string().optional(),
});

export type UserFormZodSchema = z.infer<typeof userFormZodSchema>;

export const adminUserFormZodSchema = z.object({
  name: z.string().trim().min(2, "O nome deve conter no mínimo 2 caracteres!").max(200),
  email: z.email("Email inválido!"),
  password: z.string().min(8, "A senha deve conter no mínimo 8 caracteres!").max(100).refine((value) => new TextEncoder().encode(value).length <= 72, "A senha deve ter no máximo 72 bytes."),
  roles: z.enum([Roles.ADMIN, Roles.EMPLOYEE], { message: "Selecione o perfil de acesso." }),
});

export type AdminUserFormZodSchema = z.infer<typeof adminUserFormZodSchema>;
