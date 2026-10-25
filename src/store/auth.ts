import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { api } from '../services/api';
import { User } from '../types';

const KEY = 'session';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  restore: () => Promise<void>;
  signIn: (email: string, password: string, remember?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  user: null,
  token: null,
  loading: true,
  async restore() {
    try {
      const raw = await SecureStore.getItemAsync(KEY);
      if (raw) set({ ...JSON.parse(raw) });
    } catch {
      // sesión corrupta o SecureStore no disponible (web): se ignora
    } finally {
      set({ loading: false });
    }
  },
  async signIn(email, password, remember = true) {
    const { token, user } = await api.login(email, password);
    // Sin "Recordarme" la sesión vive solo en memoria y se pierde al cerrar la app.
    if (remember) await SecureStore.setItemAsync(KEY, JSON.stringify({ token, user })).catch(() => {});
    set({ token, user });
  },
  async signOut() {
    await SecureStore.deleteItemAsync(KEY).catch(() => {});
    set({ token: null, user: null });
  },
}));
