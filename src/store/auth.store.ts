import { create } from "zustand";
import { tokenStorage } from "@/services/http/tokenStorage";
import type { AuthUser } from "@/shared/types/auth";

type AuthState = {
  accessToken: string | null;
  user: AuthUser | null;
  setToken: (token: string | null) => void;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  // Access token lives in memory only (not localStorage).
  // tokenStorage module mirrors this for use outside React (e.g. apiClient).
  accessToken: null,
  user: null,

  setToken: (token) => {
    tokenStorage.setAccessToken(token);
    set({ accessToken: token });
  },

  setUser: (user) => set({ user }),

  logout: () => {
    tokenStorage.clearAccessToken();
    set({ accessToken: null, user: null });
  },
}));
