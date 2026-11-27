import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import apiClient from "../api/client";

export interface Permission {
  id: number;
  slug: string;
  module: string;
  description: string;
}

export interface Role {
  id: number;
  nom: string;
  permissions: Permission[];
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role?: Role | null;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Check if the current user has a given permission slug */
  can: (slug: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<AuthUser | null>(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  async function login(email: string, password: string) {
    const { data } = await apiClient.post("/auth/login", { email, password });
    localStorage.setItem("token", data.access_token);
    setToken(data.access_token);

    // /auth/me returns user with role.permissions loaded
    const meResponse = await apiClient.get("/auth/me");
    const userData: AuthUser = meResponse.data;
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }

  async function logout() {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        await apiClient.post("/auth/logout");
      }
    } catch (error) {
      console.warn("Logout API failed, clearing local session anyway.", error);
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setToken(null);
      setUser(null);
    }
  }

  const can = useCallback(
    (slug: string): boolean => {
      if (!user?.role?.permissions) return false;
      return user.role.permissions.some((p) => p.slug === slug);
    },
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, token, login, logout, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé dans un AuthProvider");
  return ctx;
}

export function usePermission(slug: string): boolean {
  const { can } = useAuth();
  return can(slug);
}
