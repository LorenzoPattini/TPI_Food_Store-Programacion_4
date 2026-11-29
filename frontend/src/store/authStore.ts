import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../shared/api/client';

export type User = {
  id: number;
  username: string;
  full_name: string;
  email: string;
  role: 'user' | 'admin';
  disabled: boolean;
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
      // Se guarda el perfil del usuario, nunca el JWT.
      partialize: (state) => ({ user: state.user }),
      // Se fuerza la comprobación real contra /auth/me al recargar.
      // Esto evita confiar en un usuario antiguo guardado en localStorage.
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Pick<AuthState, 'user'> | undefined;
        return {
          ...currentState,
          user: persisted?.user ?? null,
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
