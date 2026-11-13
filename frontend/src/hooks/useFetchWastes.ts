import { useQuery } from "@tanstack/react-query";
import { fetchAllPages } from "../helpers/fetchAllPages";
import type { Waste } from "../models/waste.model";

async function fetchWastes(): Promise<Waste[]> {
  return fetchAllPages<Waste>("/wastes", "wastes");
}

export function useFetchWastes() {
  return useQuery({
    queryKey: ["wastes"],
    queryFn: fetchWastes,
  });
}
