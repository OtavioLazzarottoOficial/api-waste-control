import z from "zod";
import { useZodForm } from "../hooks/useZodForm";
import { isValidQuantity } from "../helpers/quantity";

export enum ReasonType {
  LEFTOVER = "LEFTOVER",
  ITSPOILED = "ITSPOILED",
  ERROR_PREPARATION = "ERROR_PREPARATION",
}


export const wasteFormZodSchema = z.object({
  id: z.string().uuid().optional(),
  mealItemId: z.string().uuid(),
  quantity: z.coerce.number().refine(isValidQuantity, "Informe valor entre 0 e 99.999.999,99 com até duas casas decimais."),
  reason: z.nativeEnum(ReasonType),
  type: z.string().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

export const useWasteFormZodSchema = () => {
  return useZodForm(wasteFormZodSchema);
};
