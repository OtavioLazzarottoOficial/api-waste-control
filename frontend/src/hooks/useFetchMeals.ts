import { useQuery } from "@tanstack/react-query";
import { fetchAllPages } from "../helpers/fetchAllPages";
import type { Meal } from "../models/meal.model";

async function FetchMeals(): Promise<Meal[]> {
  return fetchAllPages<Meal>("/meals", "meals");
}

export function useFetchMeals() {
  return useQuery({
    queryKey: ["meals"],
    queryFn: FetchMeals,
  });
}
