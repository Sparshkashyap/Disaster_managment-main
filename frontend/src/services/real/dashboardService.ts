import type { ActivityEntry, KpiStats } from '@/types';
import { apiClient } from '../api/client';

export const realDashboardService = {
  async stats(): Promise<KpiStats> { const { data } = await apiClient.get('/dashboard/stats'); return data.data; },
  async activity(): Promise<ActivityEntry[]> { const { data } = await apiClient.get('/dashboard/activity'); return data.data; },
  async analytics(): Promise<unknown> { const { data } = await apiClient.get('/analytics/summary'); return data.data; },
};
