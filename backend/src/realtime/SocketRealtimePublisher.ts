import type { Server } from 'socket.io';
import type { RealtimePublisher } from './RealtimePublisher.js';

export class SocketRealtimePublisher implements RealtimePublisher {
  constructor(private io: Server) {}
  async publishUser(userId: string, event: string, payload: unknown) { this.io.to(`user:${userId}`).emit(event, payload); }
  async publishRole(role: string, event: string, payload: unknown) { this.io.to(`role:${role}`).emit(event, payload); }
  async publishAll(event: string, payload: unknown) { this.io.emit(event, payload); }
}
