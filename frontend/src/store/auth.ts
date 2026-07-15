import { create } from "zustand";

interface User {
  id: string;
  email: string;
  full_name: string;
  role: string;
  is_verified: boolean;
  referral_code: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  setTokens: (access: string, refresh: string) => void;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated:
    typeof window !== "undefined" && !!localStorage.getItem("access_token"),

  setTokens: (access, refresh) => {
    localStorage.setItem("access_token", access);
    localStorage.setItem("refresh_token", refresh);
    // Cookie pour le middleware Next.js (server-side)
    document.cookie = `access_token=${access}; path=/; max-age=1800; SameSite=Lax`;
    set({ isAuthenticated: true });
  },

  setUser: (user) => set({ user }),

  logout: () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    document.cookie = "access_token=; path=/; max-age=0";
    set({ user: null, isAuthenticated: false });
  },
}));
