export class SocketRealtimePublisher {
    io;
    constructor(io) {
        this.io = io;
    }
    async publishUser(userId, event, payload) { this.io.to(`user:${userId}`).emit(event, payload); }
    async publishRole(role, event, payload) { this.io.to(`role:${role}`).emit(event, payload); }
    async publishAll(event, payload) { this.io.emit(event, payload); }
}
