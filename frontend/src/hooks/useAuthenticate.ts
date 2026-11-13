import { useMutation } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import { api } from "../helpers/api";
import { notifyError, notifySuccess } from "../helpers/notifications";
import type { Authenticate } from "../models/authenticate.model";
import { useAuth } from "../contexts/auth-context";
import { translateError } from "../helpers/translateError";

async function auth(data: Authenticate): Promise<string> {
  const response = await api.post("/sessions", data);
  return response.data.access_token;
}

export function useAuthenticate() {
  const { login } = useAuth();

  return useMutation<string, AxiosError<{ message?: string; error?: string }>, Authenticate>({
    mutationFn: auth,
    onSuccess: async (access_token) => {
      try { await login(access_token); notifySuccess("Login realizado com sucesso."); }
      catch { notifyError("Não foi possível validar a sessão. Tente novamente."); }
    },
    onError: (error) => {
      console.error("Erro ao autenticar:", error?.message);
      // try to extract backend message when available
      const backendMsg = error?.response?.data;
      const message = backendMsg?.message || backendMsg?.error || error?.message || "Erro ao autenticar.";
      notifyError(translateError(String(message)));
    },
  });
}
