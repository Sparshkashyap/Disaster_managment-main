import type { Incident, IncidentStatus, StatusUpdate, IncidentSeverity, IncidentCategory, GeoPoint } from '@/types';
import { mockIncidents } from '@/data/incidents';
import { sleep, randomId } from '@/utils';

const delay = () => sleep(250 + Math.random() * 350);

// Working copy so mock state updates are reflected across the app
let incidents: Incident[] = mockIncidents.map((i) => ({ ...i }));

export interface IncidentQuery {
  status?: IncidentStatus;
  severity?: IncidentSeverity;
  category?: IncidentCategory;
  search?: string;
  assignedResponderId?: string;
  reportedBy?: string;
}

export interface CreateIncidentPayload {
  title: string;
  description: string;
  category: IncidentCategory;
  severity: IncidentSeverity;
  location: GeoPoint;
  reportedBy: string;
  images?: Incident['images'];
}

function paginate<T>(items: T[], page: number, pageSize: number) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), total, page, pageSize, totalPages };
}

export const mockIncidentService = {
  async list(q: IncidentQuery = {}, page = 1, pageSize = 10) {
    await delay();
    let result = [...incidents];
    if (q.status) result = result.filter((i) => i.status === q.status);
    if (q.severity) result = result.filter((i) => i.severity === q.severity);
    if (q.category) result = result.filter((i) => i.category === q.category);
    if (q.assignedResponderId)
      result = result.filter((i) => i.assignedResponderId === q.assignedResponderId);
    if (q.reportedBy) result = result.filter((i) => i.reportedBy === q.reportedBy);
    if (q.search) {
      const s = q.search.toLowerCase();
      result = result.filter(
        (i) =>
          i.title.toLowerCase().includes(s) ||
          i.code.toLowerCase().includes(s) ||
          i.location.label.toLowerCase().includes(s) ||
          i.description.toLowerCase().includes(s)
      );
    }
    result.sort((a, b) => new Date(b.reportedAt).getTime() - new Date(a.reportedAt).getTime());
    return paginate(result, page, pageSize);
  },

  async get(id: string): Promise<Incident> {
    await delay();
    const inc = incidents.find((i) => i.id === id);
    if (!inc) throw new Error('Incident not found');
    return inc;
  },

  async create(payload: CreateIncidentPayload): Promise<Incident> {
    await delay();
    const now = new Date().toISOString();
    const code = `DC-2026-${String(incidents.length + 1).padStart(3, '0')}`;
    const incident: Incident = {
      id: randomId('inc'),
      code,
      title: payload.title,
      description: payload.description,
      category: payload.category,
      severity: payload.severity,
      status: 'reported',
      location: payload.location,
      reportedBy: payload.reportedBy,
      reportedAt: now,
      images: payload.images ?? [],
      resourceIds: [],
      statusHistory: [
        { id: randomId('s'), status: 'reported', note: 'Incident reported', at: now, by: 'You' },
      ],
    };
    incidents = [incident, ...incidents];
    return incident;
  },

  async updateStatus(
    id: string,
    status: IncidentStatus,
    note: string,
    by: string
  ): Promise<Incident> {
    await delay();
    const inc = incidents.find((i) => i.id === id);
    if (!inc) throw new Error('Incident not found');
    const update: StatusUpdate = {
      id: randomId('s'),
      status,
      note,
      at: new Date().toISOString(),
      by,
    };
    inc.status = status;
    inc.statusHistory = [...inc.statusHistory, update];
    return inc;
  },

  async assignResponder(id: string, responderId: string, by: string): Promise<Incident> {
    await delay();
    const inc = incidents.find((i) => i.id === id);
    if (!inc) throw new Error('Incident not found');
    inc.assignedResponderId = responderId;
    if (inc.status === 'reported' || inc.status === 'verified') {
      inc.status = 'assigned';
      inc.statusHistory = [
        ...inc.statusHistory,
        {
          id: randomId('s'),
          status: 'assigned',
          note: 'Responder assigned',
          at: new Date().toISOString(),
          by,
        },
      ];
    }
    return inc;
  },

  async allocateResource(id: string, resourceId: string): Promise<Incident> {
    await delay();
    const inc = incidents.find((i) => i.id === id);
    if (!inc) throw new Error('Incident not found');
    if (!inc.resourceIds.includes(resourceId)) inc.resourceIds.push(resourceId);
    return inc;
  },

  async deallocateResource(id: string, resourceId: string): Promise<Incident> {
    await delay();
    const inc = incidents.find((i) => i.id === id);
    if (!inc) throw new Error('Incident not found');
    inc.resourceIds = inc.resourceIds.filter((r) => r !== resourceId);
    return inc;
  },

  async map() {
    await delay();
    return incidents.map((incident) => ({
      id: incident.id,
      code: incident.code,
      title: incident.title,
      category: incident.category,
      severity: incident.severity,
      status: incident.status,
      location: incident.location,
    }));
  },
};
