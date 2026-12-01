import type { ActivityEntry } from '@/types';

export const mockActivity: ActivityEntry[] = [
  {
    id: 'a1',
    type: 'incident',
    message: 'New critical incident reported — Severe flooding in Mathura',
    at: '2026-11-24T06:15:00+05:30',
  },
  {
    id: 'a2',
    type: 'assignment',
    message: 'NDRF team and ambulance assigned to DC-2026-001',
    at: '2026-11-24T06:30:00+05:30',
  },
  {
    id: 'a3',
    type: 'status',
    message: 'DC-2026-002 status updated to On site',
    at: '2026-11-24T06:05:00+05:30',
  },
  {
    id: 'a4',
    type: 'incident',
    message: 'New high-severity incident — Landslide on Mussoorie road',
    at: '2026-11-24T04:30:00+05:30',
  },
  {
    id: 'a5',
    type: 'resource',
    message: 'Fire Engine MF-04 deployed to Mumbai factory fire',
    at: '2026-11-24T05:55:00+05:30',
  },
  {
    id: 'a6',
    type: 'user',
    message: 'New responder registration pending approval — Dr. Ananya Reddy',
    at: '2026-11-20T08:05:00+05:30',
  },
  {
    id: 'a7',
    type: 'status',
    message: 'DC-2026-005 resolved — Earthquake tremors, no damage',
    at: '2026-11-23T23:00:00+05:30',
  },
];
