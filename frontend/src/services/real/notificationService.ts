import type { Notification } from '@/types';
import { apiClient } from '../api/client';

export const realNotificationService = {
  async list(): Promise<Notification[]> { const { data } = await apiClient.get('/notifications'); return data.data; },
  async markRead(id: string): Promise<void> { await apiClient.patch(`/notifications/${id}/read`); },
  async markAllRead(): Promise<void> { await apiClient.post('/notifications/read-all'); },
};
