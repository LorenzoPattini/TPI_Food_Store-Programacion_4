import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { api } from '../shared/api/client';
import type { Role } from '../features/types';

export type User = {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role: Role;
  disabled: boolean;
  created_at: string;
};

type AuthState = {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  checkSession: () => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      loading: true,
      setUser: (user) => set({ user }),
      checkSession: async () => {
        set({ loading: true });
        try {
          const { data } = await api.get<User>('/auth/me');
          set({ user: data, loading: false });
        } catch {
          set({ user: null, loading: false });
        }
      },
      logout: async () => {
        try {
          await api.post('/auth/logout');
        } finally {
          set({ user: null, loading: false });
        }
      },
    }),
    {
      name: 'foodstore-session',
      // Se guarda únicamente el perfil; el JWT nunca se guarda en localStorage.
      partialize: (state) => ({ user: state.user }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Pick<AuthState, 'user'> | undefined;
        return {
          ...currentState,
          user: persisted?.user ?? null,
          // La sesión siempre se valida contra /auth/me al iniciar.
          loading: true,
        };
      },
    },
  ),
);

if (typeof window !== 'undefined') {
  window.addEventListener('session-expired', () => {
    useAuth.getState().setUser(null);
  });
}