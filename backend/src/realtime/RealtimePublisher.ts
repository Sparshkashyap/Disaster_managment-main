export interface RealtimePublisher {
  publishUser(userId: string, event: string, payload: unknown): Promise<void>;
  publishRole(role: string, event: string, payload: unknown): Promise<void>;
  publishAll(event: string, payload: unknown): Promise<void>;
}
