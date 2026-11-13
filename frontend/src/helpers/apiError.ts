import axios from "axios";
import { translateError } from "./translateError";

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 409) return "Não foi possível concluir: há dados relacionados ou um registro duplicado.";
    const message = error.response?.data?.message;
    if (typeof message === "string" && message !== "Validation failed") return translateError(message);
  }
  return fallback;
}
