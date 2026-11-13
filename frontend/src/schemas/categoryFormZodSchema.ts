import z from "zod";
import { useZodForm } from "../hooks/useZodForm";

export const categoryFormZodSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().max(200).refine((name) => name.trim().length > 0, "Nome da categoria é obrigatório!"),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const useCategoryFormZodSchema = () => {
  return useZodForm(categoryFormZodSchema);
};
