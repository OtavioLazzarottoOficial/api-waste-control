import z from "zod";
import { useZodForm } from "../hooks/useZodForm";
import { isValidQuantity } from "../helpers/quantity";

export const mealItemFormZodSchema = z.object({
  mealId: z.string().uuid().optional(),
  foodId: z.string().uuid(),
  reason: z.string().optional(),
  quantityServed: z.coerce.number().refine(isValidQuantity, "Informe valor entre 0 e 99.999.999,99 com até duas casas decimais."),
  quantityConsumed: z.coerce.number().refine(isValidQuantity, "Quantidade inválida."),
}).refine((item) => item.quantityConsumed <= item.quantityServed, { path: ["quantityServed"], message: "A quantidade servida não pode ser menor que a consumida." });

export const useMealItemFormZodSchema = () => {
  return useZodForm(mealItemFormZodSchema);
};
