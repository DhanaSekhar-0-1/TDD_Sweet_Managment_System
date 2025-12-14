// src/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { api } from '../services/api';

export interface User {
  id: number;
  email: string;
  role: 'user' | 'admin';
  created_at?: string;
  updated_at?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User, token: string) => void;
  checkAuth: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        try {
          const response = await api.post('/auth/login', { email, password });
          const { user, token } = response.data;

          set({
            user,
            token,
            isAuthenticated: true,
          });

          // Set default authorization header
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } catch (error: any) {
          console.error('Login failed:', error);
          throw error;
        }
      },

      register: async (email: string, password: string) => {
        try {
          const response = await api.post('/auth/register', { email, password });
          const { user, token } = response.data;

          set({
            user,
            token,
            isAuthenticated: true,
          });

          // Set default authorization header
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } catch (error: any) {
          console.error('Registration failed:', error);
          throw error;
        }
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });

        // Remove authorization header
        delete api.defaults.headers.common['Authorization'];
      },

      setUser: (user: User, token: string) => {
        set({
          user,
          token,
          isAuthenticated: true,
        });

        // Set default authorization header
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      },

      checkAuth: async () => {
        const { token } = get();

        if (!token) {
          return false;
        }

        try {
          // Verify token is still valid
          const response = await api.get('/auth/verify', {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (response.data.valid) {
            // Update user data if needed
            if (response.data.user) {
              set({ user: response.data.user });
            }
            return true;
          } else {
            // Token is invalid, logout
            get().logout();
            return false;
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          get().logout();
          return false;
        }
      },
    }),
    {
      name: 'auth-storage', // localStorage key
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Initialize auth state on app load
export const initializeAuth = () => {
  const { token } = useAuthStore.getState();
  
  if (token) {
    // Set authorization header from persisted token
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    
    // Verify token is still valid
    useAuthStore.getState().checkAuth();
  }
};