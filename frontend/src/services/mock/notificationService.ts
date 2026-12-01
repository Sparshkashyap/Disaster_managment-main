import type { Notification } from '@/types';
import { mockNotifications } from '@/data/notifications';
import { sleep } from '@/utils';

const delay = () => sleep(200 + Math.random() * 200);
let notifications: Notification[] = mockNotifications.map((n) => ({ ...n }));

export const mockNotificationService = {
  async list(): Promise<Notification[]> {
    await delay();
    return [...notifications].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
  },
  async markRead(id: string): Promise<void> {
    await delay();
    const n = notifications.find((x) => x.id === id);
    if (n) n.read = true;
  },
  async markAllRead(): Promise<void> {
    await delay();
    notifications.forEach((n) => (n.read = true));
  },
};
