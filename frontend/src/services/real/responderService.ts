import type { Responder, ResponderStatus } from '@/types';
import { apiClient } from '../api/client';

export const realResponderService = {
  async list(search?: string): Promise<Responder[]> { const { data } = await apiClient.get('/responders', { params: search ? { search } : {} }); return data.data; },
  async available(): Promise<Responder[]> { const { data } = await apiClient.get('/responders/available'); return data.data; },
  async setAvailability(id: string, availability: ResponderStatus): Promise<Responder> { const { data } = await apiClient.patch(`/responders/${id}/availability`, { availability }); return data.data; },
};
