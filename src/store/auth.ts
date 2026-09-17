import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { authApi } from '@/services/gym-service';
import { getToken, setToken, setUnauthorizedHandler } from '@/services/api-client';
import type { AuthUser } from '@/types';

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null);
  const token = ref<string | null>(getToken());
  const loading = ref(false);
  const error = ref<string | null>(null);

  const isAuthenticated = computed(() => Boolean(token.value && user.value));
  const isAdmin = computed(() => user.value?.role === 'admin');

  const clear = () => {
    user.value = null;
    token.value = null;
    setToken(null);
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    loading.value = true;
    error.value = null;
    try {
      const result = await authApi.login(email, password);
      setToken(result.token);
      token.value = result.token;
      user.value = result.user;
      return true;
    } catch (caught) {
      error.value = caught instanceof Error ? caught.message : 'Sign in failed';
      clear();
      return false;
    } finally {
      loading.value = false;
    }
  };

  /** Restores the session on a hard refresh; resolves to false for a stale token. */
  const restore = async (): Promise<boolean> => {
    if (!token.value) return false;
    if (user.value) return true;
    try {
      user.value = await authApi.me();
      return true;
    } catch {
      clear();
      return false;
    }
  };

  const logout = () => {
    clear();
    error.value = null;
  };

  // A rejected token anywhere in the app drops the session immediately.
  setUnauthorizedHandler(clear);

  return { user, token, loading, error, isAuthenticated, isAdmin, login, restore, logout };
});

export default useAuthStore;
