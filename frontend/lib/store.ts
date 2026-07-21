/* ==========================================================================
   FINSPHERE — Zustand Global Store
   Manages auth state, user profile, and app-wide UI state.
   ========================================================================== */

import { create } from 'zustand';
import type { User, FinancialProfileResponse, PredictionResponse } from '@/types';
import api from '@/lib/api';

// ─── Store Interface ─────────────────────────────────────────────────────────

interface AppState {
  // Auth
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Profile & Prediction (cached)
  profile: FinancialProfileResponse | null;
  prediction: PredictionResponse | null;

  // UI
  sidebarCollapsed: boolean;

  // Actions
  setAuth: (token: string, user: User) => void;
  setUser: (user: User) => void;
  logout: () => void;
  loadUser: () => Promise<void>;
  setProfile: (profile: FinancialProfileResponse) => void;
  setPrediction: (prediction: PredictionResponse) => void;
  toggleSidebar: () => void;
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  user: null,
  token: typeof window !== 'undefined' ? localStorage.getItem('finsphere_token') : null,
  isAuthenticated: typeof window !== 'undefined' ? !!localStorage.getItem('finsphere_token') : false,
  isLoading: false,
  profile: null,
  prediction: null,
  sidebarCollapsed: false,

  // Set auth after login/signup
  setAuth: (token: string, user: User) => {
    localStorage.setItem('finsphere_token', token);
    set({ token, user, isAuthenticated: true });
  },

  setUser: (user: User) => set({ user }),

  // Logout
  logout: () => {
    localStorage.removeItem('finsphere_token');
    set({
      token: null,
      user: null,
      isAuthenticated: false,
      profile: null,
      prediction: null,
    });
  },

  // Load user from token
  loadUser: async () => {
    const token = get().token;
    if (!token) return;

    set({ isLoading: true });
    try {
      const user = await api.auth.me();
      set({ user, isAuthenticated: true });
    } catch {
      // Token expired or invalid
      localStorage.removeItem('finsphere_token');
      set({ token: null, user: null, isAuthenticated: false });
    } finally {
      set({ isLoading: false });
    }
  },

  setProfile: (profile: FinancialProfileResponse) => set({ profile }),
  setPrediction: (prediction: PredictionResponse) => set({ prediction }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
}));
