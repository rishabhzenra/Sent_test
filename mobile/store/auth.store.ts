import { create } from 'zustand';
import { getStoredSession, clearSession, SentinelUser } from '../services/auth.service';

interface AuthState {
  user: SentinelUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  initialize: () => Promise<void>;
  setUser: (user: SentinelUser) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  isAuthenticated: false,

  initialize: async () => {
    try {
      const user = await getStoredSession();
      set({ user, isAuthenticated: !!user, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  setUser: (user) => set({ user, isAuthenticated: true }),

  logout: async () => {
    await clearSession();
    set({ user: null, isAuthenticated: false });
  },
}));
