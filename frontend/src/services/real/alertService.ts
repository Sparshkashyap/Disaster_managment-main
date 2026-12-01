import type { HazardWarning } from '@/types';
import { apiClient } from '../api/client';

export const realAlertService = {
  async list(): Promise<HazardWarning[]> { const { data } = await apiClient.get('/alerts'); return data.data; },
  async create(payload: { title:string; message:string; type:'watch'|'alert'|'warning'; area?:string; expiresAt?:string }): Promise<HazardWarning> { const { data } = await apiClient.post('/alerts', payload); return data.data; },
};
