import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import type { User } from "../models/user.model";
import { api } from "../helpers/api";
import { useQueryClient } from "@tanstack/react-query";

interface AuthContextProps {
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextProps>({} as AuthContextProps);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(() => !!localStorage.getItem("token"));

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const token = localStorage.getItem("token");
      if (!token) { if (active) setIsLoading(false); return; }
      try {
        const { exp } = jwtDecode<{ exp: number }>(token);
        if (!exp || exp * 1000 <= Date.now()) {
          if (active && localStorage.getItem("token") === token) { localStorage.removeItem("token"); setUser(null); queryClient.clear(); setIsLoading(false); }
          return;
        }
      } catch {
        if (active && localStorage.getItem("token") === token) { localStorage.removeItem("token"); setUser(null); queryClient.clear(); setIsLoading(false); }
        return;
      }
      try {
        const response = await api.get<User>("/sessions/me");
        if (active && localStorage.getItem("token") === token) setUser(response.data);
      } catch { /* Mantém a sessão em falhas temporárias de rede; 401 é tratado pelo interceptor. */ }
      finally { if (active) setIsLoading(false); }
    };
    void refresh();
    window.addEventListener("focus", refresh);
    const interval = window.setInterval(refresh, 30000);
    return () => { active = false; window.clearInterval(interval); window.removeEventListener("focus", refresh); };
  }, [queryClient]);

  async function login(token: string) {
    localStorage.setItem("token", token);
    let response;
    try { response = await api.get<User>("/sessions/me"); }
    catch (error) { localStorage.removeItem("token"); throw error; }
    setUser(response.data);
    navigate("/dashboard");
  }

  function logout() {
    localStorage.removeItem("token");
    queryClient.clear();
    setUser(null);
    navigate("/");
  }

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, logout, isLoading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
