import { Server as SocketIOServer } from 'socket.io';

let ioInstance: SocketIOServer | null = null;

export function initSocketIO(server: any, corsOrigin: string): SocketIOServer {
  ioInstance = new SocketIOServer(server, {
    cors: {
      origin: corsOrigin,
      credentials: true
    }
  });

  ioInstance.on('connection', (socket) => {
    console.log(`[Socket.IO] Client connected: ${socket.id}`);
    socket.on('disconnect', () => {
      console.log(`[Socket.IO] Client disconnected: ${socket.id}`);
    });
  });

  return ioInstance;
}

export function getSocketIO(): SocketIOServer | null {
  return ioInstance;
}

export function broadcastSocketEvent(event: string, data: any) {
  if (ioInstance) {
    ioInstance.emit(event, data);
  }
}
