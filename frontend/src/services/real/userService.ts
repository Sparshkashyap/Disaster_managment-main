import type { User } from '@/types';
import { apiClient } from '../api/client';

export const realUserService = {
  async list(search?: string, role?: string, status?: string): Promise<User[]> { const { data } = await apiClient.get('/users', { params: { search, role, status, page: 1, pageSize: 100 } }); return data.data.items; },
  async setActive(id: string, active: boolean): Promise<User> { const { data } = await apiClient.patch(`/users/${id}/status`, { active }); return data.data; },
  async approve(id: string): Promise<User> { const { data } = await apiClient.post(`/users/${id}/approve`); return data.data; },
  async reject(id: string): Promise<User> { const { data } = await apiClient.post(`/users/${id}/reject`); return data.data; },
};
