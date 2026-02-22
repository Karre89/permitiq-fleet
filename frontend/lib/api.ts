import axios from 'axios';
import { supabase } from './supabase';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const API_TIMEOUT = Number(process.env.NEXT_PUBLIC_API_TIMEOUT) || 30000;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach Supabase access token when available
api.interceptors.request.use(
  async (config) => {
    if (typeof window !== 'undefined') {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      if (!config.headers) {
        config.headers = {} as any;
      }

      if (token) {
        if (typeof (config.headers as any).set === 'function') {
          (config.headers as any).set('Authorization', `Bearer ${token}`);
        } else {
          (config.headers as Record<string, string>).Authorization = `Bearer ${token}`;
        }
      } else {
        if (typeof (config.headers as any).delete === 'function') {
          (config.headers as any).delete('Authorization');
        } else {
          delete (config.headers as Record<string, string>).Authorization;
        }
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      await supabase.auth.signOut();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

// Health check
export const healthCheck = () => api.get('/health');
