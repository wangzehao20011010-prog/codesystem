// @ts-nocheck
/* eslint-env jest */
import { useAuthStore } from './authStore';

describe('authStore', () => {
  beforeEach(() => {
    // Reset store state between tests
    useAuthStore.setState({ user: null, isAuthenticated: false, token: null });
    try { localStorage.clear(); } catch {}
  });

  it('logs in and out', () => {
    const user = { id: '1', username: 'u', email: 'e@example.com', role: 'student', createdAt: new Date().toISOString() };
    const token = 'tkn';

    const store = useAuthStore.getState();
    store.login(user, token);

    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().user?.username).toBe('u');

    store.logout();
    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('updates user', () => {
    const store = useAuthStore.getState();
    const user = { id: '1', username: 'u', email: 'e@example.com', role: 'student', createdAt: new Date().toISOString() };

    store.login(user, 't');
    useAuthStore.getState().updateUser({ full_name: '张三' });

    expect(useAuthStore.getState().user?.full_name).toBe('张三');
  });
});