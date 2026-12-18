// Imports
import { create } from "zustand";
import type { AuthUser } from "@/types/auth";

// Types
interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isReady: boolean;
  restoreSession: () => void;
  setUser: (user: AuthUser | null) => void;
  setToken: (token: string | null) => void;
  logout: () => void;
}

const tokenKey = "linkedin-auth-token";

// Storage
function storeToken(token: string | null) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    if (token) {
      window.localStorage.setItem(tokenKey, token);
    } else {
      window.localStorage.removeItem(tokenKey);
    }
  } catch {
    // Unavailable
  }
}

// State
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isReady: false,

  restoreSession() {
    if (typeof window === "undefined" || get().isReady) {
      return;
    }

    let token = null;

    try {
      token = window.localStorage.getItem(tokenKey);

      // Migration
      const previousToken = window.sessionStorage.getItem(tokenKey);
      if (previousToken !== null) {
        window.sessionStorage.removeItem(tokenKey);
        if (!token) {
          token = previousToken;
          storeToken(token);
        }
      }
    } catch {
      // Unavailable
    }

    set({ token, isReady: true });
  },

  setUser(user) {
    set({ user });
  },

  setToken(token) {
    storeToken(token);
    set({ token, user: null });
  },

  logout() {
    storeToken(null);
    set({ token: null, user: null });
  },
}));
