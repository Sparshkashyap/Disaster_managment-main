import type { User, UserRole } from '@/types';
import { apiClient } from '../api/client';

interface LoginCredentials { email: string; password: string }
interface RegisterPayload { name: string; email: string; password: string; role: UserRole; phone?: string }

export const realAuthService = {
  async login(payload: LoginCredentials): Promise<User> {
    const { data } = await apiClient.post('/auth/login', payload);
    localStorage.setItem('dc_auth_token', data.data.accessToken);
    localStorage.setItem('dc_session_user', JSON.stringify(data.data.user));
    return data.data.user;
  },
  async register(payload: RegisterPayload): Promise<User> {
    const { data } = await apiClient.post('/auth/register', payload);
    localStorage.setItem('dc_auth_token', data.data.accessToken);
    localStorage.setItem('dc_session_user', JSON.stringify(data.data.user));
    return data.data.user;
  },
  async logout(): Promise<void> {
    try { await apiClient.post('/auth/logout'); } finally {
      localStorage.removeItem('dc_auth_token');
      localStorage.removeItem('dc_session_user');
    }
  },
  getCurrentUser(): User | null {
    const raw = localStorage.getItem('dc_session_user') ?? localStorage.getItem('dc_mock_session');
    if (!raw) return null;
    try { return JSON.parse(raw) as User; } catch { return null; }
  },
  async forgotPassword(email: string): Promise<{ message: string }> {
    const { data } = await apiClient.post('/auth/forgot-password', { email });
    return data.data;
  },
};
