// src/store/authStore.js
import { create } from 'zustand';
import API from '../api/axios';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isCheckingAuth: true,
  loading: false,
  error: null,

  // Verify user on application load / page refresh
  checkAuth: async () => {
    set({ isCheckingAuth: true, error: null });
    try {
      const response = await API.get('/auth/me');
      set({
        user: response.data.user,
        isAuthenticated: true,
        isCheckingAuth: false,
      });
    } catch (err) {
      // If unauthorized, just reset state silently without setting active error
      set({
        user: null,
        isAuthenticated: false,
        isCheckingAuth: false,
      });
    }
  },

  // Signup action
  signup: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await API.post('/auth/signup', { name, email, password });
      set({
        user: response.data.user,
        isAuthenticated: true,
        loading: false,
      });
    } catch (err) {
      set({
        error: err.message || 'Signup failed',
        loading: false,
        isAuthenticated: false,
      });
      throw err;
    }
  },

  // Login action
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await API.post('/auth/login', { email, password });
      set({
        user: response.data.user,
        isAuthenticated: true,
        loading: false,
      });
    } catch (err) {
      set({
        error: err.message || 'Login failed',
        loading: false,
        isAuthenticated: false,
      });
      throw err;
    }
  },

  // Logout action
  logout: async () => {
    set({ loading: true, error: null });
    try {
      await API.post('/auth/logout');
      set({
        user: null,
        isAuthenticated: false,
        loading: false,
      });
    } catch (err) {
      set({
        error: err.message || 'Logout failed',
        loading: false,
      });
      throw err;
    }
  },

  // Clear any existing errors
  clearError: () => set({ error: null }),
}));
