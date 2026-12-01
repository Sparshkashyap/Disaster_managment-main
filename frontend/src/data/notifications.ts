import type { Notification } from '@/types';

export const mockNotifications: Notification[] = [
  {
    id: 'n1',
    title: 'Critical incident assigned',
    message: 'Severe flooding in Mathura — you are the assigned responder.',
    type: 'critical',
    read: false,
    at: '2026-11-24T06:30:00+05:30',
    link: '/responder',
  },
  {
    id: 'n2',
    title: 'Status update required',
    message: 'Please update the status of incident DC-2026-003.',
    type: 'warning',
    read: false,
    at: '2026-11-24T05:05:00+05:30',
    link: '/responder',
  },
  {
    id: 'n3',
    title: 'New responder pending approval',
    message: 'Dr. Ananya Reddy (108 Ambulance) is awaiting approval.',
    type: 'info',
    read: true,
    at: '2026-11-20T08:05:00+05:30',
    link: '/admin/users',
  },
  {
    id: 'n4',
    title: 'Cyclone warning issued',
    message: 'IMD cyclone alert for coastal Odisha has been verified.',
    type: 'critical',
    read: false,
    at: '2026-11-24T03:20:00+05:30',
    link: '/weather',
  },
  {
    id: 'n5',
    title: 'Incident resolved',
    message: 'DC-2026-005 (earthquake tremors) has been closed.',
    type: 'success',
    read: true,
    at: '2026-11-23T23:05:00+05:30',
  },
];
