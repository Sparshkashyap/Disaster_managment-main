import type { Responder, ResponderStatus } from '@/types';
import { mockResponders } from '@/data/responders';
import { sleep } from '@/utils';

const delay = () => sleep(250 + Math.random() * 350);
let responders: Responder[] = mockResponders.map((r) => ({ ...r }));

export const mockResponderService = {
  async list(search?: string) {
    await delay();
    let result = [...responders];
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.name.toLowerCase().includes(s) ||
          r.agency.toLowerCase().includes(s) ||
          r.specialization.toLowerCase().includes(s)
      );
    }
    return result;
  },

  async available() {
    await delay();
    return responders.filter((r) => r.availability === 'available');
  },

  async setAvailability(id: string, availability: ResponderStatus): Promise<Responder> {
    await delay();
    const r = responders.find((x) => x.id === id);
    if (!r) throw new Error('Responder not found');
    r.availability = availability;
    return r;
  },
};
