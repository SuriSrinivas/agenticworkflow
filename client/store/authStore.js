import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api, { apiBaseUrl, setAuthToken } from '../lib/api';

function authErrorMessage(error, fallback) {
  if (error.response?.data?.error?.message) {
    return error.response.data.error.message;
  }

  if (error.response?.data?.error?.details?.length) {
    return error.response.data.error.details.map((detail) => detail.msg).join(' ');
  }

  if (error.request) {
    return `Could not reach the API at ${apiBaseUrl}. Check that the backend is running.`;
  }

  return error.message || fallback;
}

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      error: null,
      isAuthenticated: false,

      register: async (payload) => {
        set({ loading: true, error: null });
        try {
          const { data } = await api.post('/auth/register', payload);
          setAuthToken(data.token);
          set({ user: data.user, token: data.token, isAuthenticated: true, loading: false });
          return data;
        } catch (error) {
          const message = authErrorMessage(error, 'Registration failed.');
          set({ error: message, loading: false });
          throw new Error(message);
        }
      },

      login: async (payload) => {
        set({ loading: true, error: null });
        try {
          const { data } = await api.post('/auth/login', payload);
          setAuthToken(data.token);
          set({ user: data.user, token: data.token, isAuthenticated: true, loading: false });
          return data;
        } catch (error) {
          const message = authErrorMessage(error, 'Login failed.');
          set({ error: message, loading: false });
          throw new Error(message);
        }
      },

      loadProfile: async () => {
        if (!get().token) return null;
        set({ loading: true, error: null });
        try {
          const { data } = await api.get('/auth/me');
          set({ user: data.user, isAuthenticated: true, loading: false });
          return data.user;
        } catch (_error) {
          get().logout();
          return null;
        }
      },

      logout: () => {
        setAuthToken(null);
        set({ user: null, token: null, isAuthenticated: false, loading: false, error: null });
      }
    }),
    {
      name: 'agentflow-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.token) {
          setAuthToken(state.token);
        }
      }
    }
  )
);

export default useAuthStore;
