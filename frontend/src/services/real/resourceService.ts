import type { Resource } from '@/types';
import { apiClient } from '../api/client';

export const realResourceService = {
  async list(search?: string): Promise<Resource[]> { const { data } = await apiClient.get('/resources', { params: search ? { search } : {} }); return data.data; },
  async deploy(id: string, incidentId: string): Promise<Resource> { const { data } = await apiClient.post(`/resources/${id}/deploy`, { incidentId }); return data.data; },
  async recall(id: string): Promise<Resource> { const { data } = await apiClient.post(`/resources/${id}/recall`); return data.data; },
  async setMaintenance(id: string): Promise<Resource> { const { data } = await apiClient.post(`/resources/${id}/maintenance`); return data.data; },
};
