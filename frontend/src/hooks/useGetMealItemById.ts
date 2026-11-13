import { useQuery } from "@tanstack/react-query";
import { api } from "../helpers/api";
import type { ItemMeal } from "../models/itemMeal.model";

export async function getMealItemById(id: string): Promise<ItemMeal> {
  try {
    const response = await api.get(`/mealItems/${id}`);
    return response.data.mealItem;
  } catch (error) {
    console.error("Erro ao obter item de refeição:", error);
    throw error;
  }
}

export function useGetMealItemById(id: string) {
  return useQuery({
    queryKey: ["mealItems", id],
    queryFn: () => getMealItemById(id),
    enabled: !!id,
  });
}
