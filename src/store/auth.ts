import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { api } from '../services/api';
import { ProfilePatch, User } from '../types';

const KEY = 'session';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  restore: () => Promise<void>;
  signIn: (email: string, password: string, remember?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (patch: ProfilePatch) => Promise<void>;
}

export const useAuth = create<AuthState>((set, get) => ({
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
  async updateProfile(patch) {
    const { user, token } = get();
    if (!user) return;
    const updated = await api.updateProfile(user.id, patch);
    set({ user: updated });
    // Solo se reescribe la sesión guardada si el usuario eligió "Recordarme".
    const stored = await SecureStore.getItemAsync(KEY).catch(() => null);
    if (stored) await SecureStore.setItemAsync(KEY, JSON.stringify({ token, user: updated })).catch(() => {});
  },
  async signOut() {
    await SecureStore.deleteItemAsync(KEY).catch(() => {});
    set({ token: null, user: null });
  },
}));
