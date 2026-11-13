import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../helpers/api";
import { notifyError, notifySuccess } from "../helpers/notifications";
import type { UserFormZodSchema } from "../schemas/userFormZodSchema";
import { AxiosError } from "axios";
import { translateError } from "../helpers/translateError";

async function createUser(data: UserFormZodSchema): Promise<void> {
  try {
    await api.post("/accounts", data);
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export function usePostUser() {
  const queryClient = useQueryClient();
  return useMutation<void, AxiosError<{ message?: string }>, UserFormZodSchema>({
    mutationFn: createUser,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pending-users"] });
      notifySuccess("Usuário cadastrado. Ative a conta para liberar o acesso.");
    },
    onError: (error) => {
      const rawMessage = error.response?.data?.message || "Erro ao cadastrar usuário. Tente novamente.";
      notifyError(translateError(rawMessage));
    },
  });
}
