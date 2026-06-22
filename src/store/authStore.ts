import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  authApi,
  type AuthenticatedUser,
  type AuthSession
} from "@/services/api";

interface AuthState {
  user: AuthenticatedUser | null;
  token: string | null;
  isHydrated: boolean;
  isAuthenticated: boolean;
  setHydrated: (isHydrated: boolean) => void;
  setSession: (session: AuthSession) => void;
  clearSession: () => void;
  logout: (options?: { redirectTo?: string | false }) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isHydrated: false,
      isAuthenticated: false,
      setHydrated: (isHydrated) => set({ isHydrated }),
      setSession: ({ user, token }) => {
        set({
          user,
          token,
          isAuthenticated: true
        });
      },
      clearSession: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false
        });
      },
      logout: (options) => {
        set({
          user: null,
          token: null,
          isAuthenticated: false
        });
        authApi.logout(options);
      }
    }),
    {
      name: "trao.auth.store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      }
    }
  )
);
