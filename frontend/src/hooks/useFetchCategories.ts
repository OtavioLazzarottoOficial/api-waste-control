import { useQuery } from "@tanstack/react-query";
import { fetchAllPages } from "../helpers/fetchAllPages";
import type { Category } from "../models/category.model";

async function FetchCategories(): Promise<Category[]> {
  return fetchAllPages<Category>("/categories", "categories");
}

export function useFetchCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: FetchCategories,
  });
}
