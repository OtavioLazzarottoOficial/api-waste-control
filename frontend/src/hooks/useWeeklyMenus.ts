import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { api } from "../helpers/api";
import { fetchAllPages } from "../helpers/fetchAllPages";
import { notifyError, notifySuccess } from "../helpers/notifications";
import { translateError } from "../helpers/translateError";
import type { WeeklyMenuDetails, WeeklyMenuSummary } from "../models/weekly-menu.model";

type ApiError = AxiosError<{ message?: string }>;
const LIST_KEY = ["weekly-menus"];
const detailsKey = (id: string) => ["weekly-menus", id];

function onApiError(fallback: string) {
  return (error: ApiError) => notifyError(translateError(error.response?.data?.message || fallback));
}

export function useFetchWeeklyMenus() {
  return useQuery({ queryKey: LIST_KEY, queryFn: () => fetchAllPages<WeeklyMenuSummary>("/weekly-menus", "weeklyMenus") });
}

export function useWeeklyMenu(id: string) {
  return useQuery({
    queryKey: detailsKey(id),
    queryFn: async () => (await api.get<{ weeklyMenu: WeeklyMenuDetails }>(`/weekly-menus/${id}`)).data.weeklyMenu,
    enabled: !!id,
  });
}

export function useCreateWeeklyMenu() {
  const queryClient = useQueryClient();
  return useMutation<WeeklyMenuSummary, ApiError, { weekStart: string; title?: string }>({
    mutationFn: async (data) => (await api.post<{ weeklyMenu: WeeklyMenuSummary }>("/weekly-menus", data)).data.weeklyMenu,
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: LIST_KEY }); notifySuccess("Cardápio semanal criado."); },
    onError: onApiError("Erro ao criar o cardápio semanal."),
  });
}

export function useEditWeeklyMenu() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, { id: string; title: string | null }>({
    mutationFn: async ({ id, title }) => { await api.put(`/weekly-menus/${id}`, { title }); },
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: LIST_KEY }); notifySuccess("Título atualizado."); },
    onError: onApiError("Erro ao atualizar o título."),
  });
}

export function useDeleteWeeklyMenu() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: async (id) => { await api.delete(`/weekly-menus/${id}`); },
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: LIST_KEY }); notifySuccess("Cardápio semanal excluído."); },
    onError: onApiError("Erro ao excluir o cardápio semanal."),
  });
}

export function useAddMealToWeeklyMenu() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, { id: string; mealId: string; weekday: number }>({
    mutationFn: async ({ id, mealId, weekday }) => { await api.post(`/weekly-menus/${id}/entries`, { mealId, weekday }); },
    onSuccess: (_, { id }) => { void queryClient.invalidateQueries({ queryKey: detailsKey(id) }); notifySuccess("Refeição adicionada ao dia."); },
    onError: onApiError("Erro ao adicionar a refeição."),
  });
}

export function useRemoveMealFromWeeklyMenu() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, { id: string; entryId: string }>({
    mutationFn: async ({ id, entryId }) => { await api.delete(`/weekly-menus/${id}/entries/${entryId}`); },
    onSuccess: (_, { id }) => { void queryClient.invalidateQueries({ queryKey: detailsKey(id) }); notifySuccess("Refeição removida do dia."); },
    onError: onApiError("Erro ao remover a refeição."),
  });
}
