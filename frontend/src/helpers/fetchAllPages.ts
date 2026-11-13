import { api } from "./api";

export async function fetchAllPages<T>(path: string, key: string): Promise<T[]> {
  const result: T[] = [];
  for (let page = 1; page <= 10000; page++) {
    const response = await api.get<Record<string, T[]>>(path, { params: { page } });
    const items = response.data[key];
    if (!Array.isArray(items)) throw new Error("Resposta de listagem inválida.");
    result.push(...items);
    if (items.length < 20) return result;
  }
  throw new Error("A listagem excedeu o limite de páginas.");
}
