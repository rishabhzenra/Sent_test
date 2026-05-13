import { create } from 'zustand';

interface AppState {
  isOnboarded: boolean;
  theme: 'dark' | 'light';
  setOnboarded: (value: boolean) => void;
  setTheme: (theme: 'dark' | 'light') => void;
}

export const useAppStore = create<AppState>((set) => ({
  isOnboarded: false,
  theme: 'dark',
  setOnboarded: (value) => set({ isOnboarded: value }),
  setTheme: (theme) => set({ theme }),
}));
