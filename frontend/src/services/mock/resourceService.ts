import type { Resource } from '@/types';
import { mockResources } from '@/data/resources';
import { sleep } from '@/utils';

const delay = () => sleep(250 + Math.random() * 350);
let resources: Resource[] = mockResources.map((r) => ({ ...r }));

export const mockResourceService = {
  async list(search?: string) {
    await delay();
    let result = [...resources];
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (r) => r.name.toLowerCase().includes(s) || r.location.label.toLowerCase().includes(s)
      );
    }
    return result;
  },

  async deploy(id: string, incidentId: string): Promise<Resource> {
    await delay();
    const r = resources.find((x) => x.id === id);
    if (!r) throw new Error('Resource not found');
    r.status = 'deployed';
    r.assignedIncidentId = incidentId;
    return r;
  },

  async recall(id: string): Promise<Resource> {
    await delay();
    const r = resources.find((x) => x.id === id);
    if (!r) throw new Error('Resource not found');
    r.status = 'available';
    r.assignedIncidentId = undefined;
    return r;
  },

  async setMaintenance(id: string): Promise<Resource> {
    await delay();
    const r = resources.find((x) => x.id === id);
    if (!r) throw new Error('Resource not found');
    r.status = 'maintenance';
    r.assignedIncidentId = undefined;
    return r;
  },
};
