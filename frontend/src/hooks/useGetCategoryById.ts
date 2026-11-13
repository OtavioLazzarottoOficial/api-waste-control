import { useQuery } from "@tanstack/react-query";
import { api } from "../helpers/api";
import type { Category } from "../models/category.model";



export async function getCategoryById(categoryId: string): Promise<Category | undefined> {
    try {
        
        const response = await api.get(`/categories/${categoryId}`);
        return response.data.category;

    } catch (error) {
        console.error("Erro ao obter categoria:", error);
        throw error;
    }
}

export function useGetCategoryById(id: string) {
    
    return useQuery({
        queryKey: ["category", id],
        queryFn: () => getCategoryById(id),
        enabled: !!id,
    });  
    
    
}
