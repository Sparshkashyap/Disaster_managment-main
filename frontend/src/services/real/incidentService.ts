import type { Incident, IncidentStatus, IncidentSeverity, IncidentCategory, GeoPoint, Paginated, MapMarker } from '@/types';
import { apiClient } from '../api/client';

export interface IncidentQuery { status?: IncidentStatus; severity?: IncidentSeverity; category?: IncidentCategory; search?: string; assignedResponderId?: string; reportedBy?: string }
export interface CreateIncidentPayload { title: string; description: string; category: IncidentCategory; severity: IncidentSeverity; location: GeoPoint; reportedBy: string; images?: Incident['images']; affectedPeople?: number }

export const realIncidentService = {
  async list(q: IncidentQuery = {}, page = 1, pageSize = 10): Promise<Paginated<Incident>> {
    const { data } = await apiClient.get('/incidents', { params: { ...q, page, pageSize } });
    return data.data;
  },
  async get(id: string): Promise<Incident> { const { data } = await apiClient.get(`/incidents/${id}`); return data.data; },
  async create(payload: CreateIncidentPayload): Promise<Incident> { const { data } = await apiClient.post('/incidents', payload); return data.data; },
  async updateStatus(id: string, status: IncidentStatus, note: string, by: string): Promise<Incident> { void by; const { data } = await apiClient.patch(`/incidents/${id}/status`, { status, note }); return data.data; },
  async assignResponder(id: string, responderId: string, by: string): Promise<Incident> { void by; const { data } = await apiClient.post(`/incidents/${id}/assign`, { responderId }); return data.data; },
  async allocateResource(id: string, resourceId: string): Promise<Incident> { const { data } = await apiClient.post(`/incidents/${id}/resources`, { resourceId }); return data.data; },
  async deallocateResource(id: string, resourceId: string): Promise<Incident> { const { data } = await apiClient.delete(`/incidents/${id}/resources/${resourceId}`); return data.data; },
  async map(): Promise<MapMarker[]> { const { data } = await apiClient.get('/incidents/map'); return data.data; },
};
