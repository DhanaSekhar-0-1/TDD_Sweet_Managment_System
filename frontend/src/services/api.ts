// src/services/api.ts
import axios from 'axios';

// API Base URL - change this based on environment
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Create axios instance with default config
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// Request interceptor - Add auth token to requests
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const authStorage = localStorage.getItem('auth-storage');
    
    if (authStorage) {
      try {
        const { state } = JSON.parse(authStorage);
        const token = state?.token;
        
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.error('Failed to parse auth storage:', error);
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors globally
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // Unauthorized - Clear auth and redirect to login
          console.error('Unauthorized access - clearing auth');
          localStorage.removeItem('auth-storage');
          
          // Only redirect if not already on login/register page
          if (
            !window.location.pathname.includes('/login') &&
            !window.location.pathname.includes('/register')
          ) {
            window.location.href = '/login';
          }
          break;

        case 403:
          // Forbidden - User doesn't have permission
          console.error('Forbidden access');
          break;

        case 404:
          // Not found
          console.error('Resource not found:', data?.error);
          break;

        case 500:
          // Server error
          console.error('Server error:', data?.error);
          break;

        default:
          console.error('API error:', data?.error || 'Unknown error');
      }
    } else if (error.request) {
      // Request was made but no response received
      console.error('Network error - no response from server');
    } else {
      // Something else happened
      console.error('Request error:', error.message);
    }

    return Promise.reject(error);
  }
);

// API Service Functions
export const apiService = {
  // Auth endpoints
  auth: {
    register: (email: string, password: string) =>
      api.post('/auth/register', { email, password }),
    
    login: (email: string, password: string) =>
      api.post('/auth/login', { email, password }),
    
    getProfile: () => api.get('/auth/me'),
    
    verifyToken: () => api.get('/auth/verify'),
  },

  // Sweets endpoints
  sweets: {
    getAll: (params?: any) => api.get('/sweets', { params }),
    
    getById: (id: number) => api.get(`/sweets/${id}`),
    
    search: (params: any) => api.get('/sweets/search', { params }),
    
    getCategories: () => api.get('/sweets/categories'),
    
    create: (data: any) => api.post('/sweets', data),
    
    update: (id: number, data: any) => api.put(`/sweets/${id}`, data),
    
    delete: (id: number) => api.delete(`/sweets/${id}`),
    
    purchase: (id: number, quantity: number) =>
      api.post(`/sweets/${id}/purchase`, { quantity }),
    
    restock: (id: number, quantity: number) =>
      api.post(`/sweets/${id}/restock`, { quantity }),
  },

  // Mobile/Demo endpoints
  mobile: {
    getVersion: () => api.get('/mobile/version'),
    
    getFeatured: (limit?: number) =>
      api.get('/mobile/featured', { params: { limit } }),
    
    getCategories: () => api.get('/mobile/categories'),
    
    demoPurchase: (id: number, quantity: number) =>
      api.post(`/mobile/demo-purchase/${id}`, { quantity }),
    
    health: () => api.get('/mobile/health'),
  },

  // Health check
  health: () => api.get('/health'),
};

export default api;