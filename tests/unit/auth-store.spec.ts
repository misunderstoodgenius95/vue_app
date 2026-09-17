import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi, afterEach } from 'vitest';
import { useAuthStore } from '@/store/auth';

const loginResponse = {
  token: 'header.payload.signature',
  expiresIn: 3600,
  user: { id: 'u1', name: 'Alex Admin', email: 'admin@gym.test', role: 'admin' as const },
};

describe('auth store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('stores the token and user after a successful sign in', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify(loginResponse), { status: 200 })),
    );

    const auth = useAuthStore();
    const signedIn = await auth.login('admin@gym.test', 'admin123');

    expect(signedIn).toBe(true);
    expect(auth.isAuthenticated).toBe(true);
    expect(auth.isAdmin).toBe(true);
    expect(localStorage.getItem('gym.token')).toBe(loginResponse.token);
  });

  it('surfaces the API message and stays signed out on bad credentials', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ error: { code: 'unauthorized', message: 'Email or password is incorrect' } }),
          { status: 401 },
        ),
      ),
    );

    const auth = useAuthStore();
    const signedIn = await auth.login('admin@gym.test', 'wrong');

    expect(signedIn).toBe(false);
    expect(auth.error).toBe('Email or password is incorrect');
    expect(auth.isAuthenticated).toBe(false);
    expect(localStorage.getItem('gym.token')).toBeNull();
  });

  it('clears everything on sign out', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(JSON.stringify(loginResponse), { status: 200 })),
    );

    const auth = useAuthStore();
    await auth.login('admin@gym.test', 'admin123');
    auth.logout();

    expect(auth.user).toBeNull();
    expect(auth.token).toBeNull();
    expect(localStorage.getItem('gym.token')).toBeNull();
  });
});
