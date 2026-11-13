import { useQuery } from "@tanstack/react-query";
import { fetchAllPages } from "../helpers/fetchAllPages";
import type { Food } from "../models/food.model";

async function fetchFoods(): Promise<Food[]> {
  return fetchAllPages<Food>("/foods", "foods");
}

export function useFetchFoods() {
  return useQuery({
    queryKey: ["foods"],
    queryFn: fetchFoods,
  });
}
