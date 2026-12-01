import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { api } from "../helpers/api";
import { fetchAllPages } from "../helpers/fetchAllPages";
import { notifyError, notifySuccess } from "../helpers/notifications";
import { translateError } from "../helpers/translateError";
import type { ManagedUser } from "../models/managed-user.model";
import type { AdminUserFormZodSchema } from "../schemas/userFormZodSchema";

type ApiError = AxiosError<{ message?: string }>;
const USERS_KEY = ["users"];

function onApiError(fallback: string) {
  return (error: ApiError) => notifyError(translateError(error.response?.data?.message || fallback));
}

export function useFetchUsers(enabled: boolean) {
  return useQuery({
    queryKey: USERS_KEY,
    queryFn: () => fetchAllPages<ManagedUser>("/accounts", "users"),
    enabled,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, AdminUserFormZodSchema>({
    mutationFn: async (data) => { await api.post("/accounts/admin", data); },
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: USERS_KEY }); notifySuccess("Usuário criado e já ativo."); },
    onError: onApiError("Erro ao criar usuário. Tente novamente."),
  });
}

export function useSetUserActive() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, { id: string; active: boolean }>({
    mutationFn: async ({ id, active }) => { await api.patch(`/accounts/${id}/${active ? "activate" : "deactivate"}`); },
    onSuccess: (_, { active }) => { void queryClient.invalidateQueries({ queryKey: USERS_KEY }); notifySuccess(active ? "Usuário ativado." : "Usuário desativado."); },
    onError: onApiError("Não foi possível alterar a situação do usuário."),
  });
}

export function useChangeUserRole() {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, { id: string; roles: "ADMIN" | "EMPLOYEE" }>({
    mutationFn: async ({ id, roles }) => { await api.patch(`/accounts/${id}/role`, { roles }); },
    onSuccess: () => { void queryClient.invalidateQueries({ queryKey: USERS_KEY }); notifySuccess("Perfil atualizado."); },
    onError: onApiError("Não foi possível alterar o perfil."),
  });
}
