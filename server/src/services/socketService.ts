import { Server as SocketIOServer, Socket } from 'socket.io';

let ioInstance: SocketIOServer | null = null;
let connectedClients = 0;

export const initSocketServer = (io: SocketIOServer) => {
  ioInstance = io;

  io.on('connection', (socket: Socket) => {
    connectedClients++;
    console.log(`[Socket.IO] Client connected: ${socket.id} (Total: ${connectedClients})`);

    // Emit live status & ping acknowledge
    socket.emit('connection_status', {
      status: 'connected',
      connectedAt: new Date().toISOString(),
      activeClients: connectedClients,
    });

    socket.on('ping_check', (data, callback) => {
      if (typeof callback === 'function') {
        callback({ timestamp: Date.now() });
      }
    });

    socket.on('disconnect', () => {
      connectedClients = Math.max(0, connectedClients - 1);
      console.log(`[Socket.IO] Client disconnected: ${socket.id} (Total: ${connectedClients})`);
    });
  });

  return io;
};

export const getIO = (): SocketIOServer | null => {
  return ioInstance;
};

export const broadcastEvent = (event: string, payload: any) => {
  if (ioInstance) {
    ioInstance.emit(event, {
      ...payload,
      emittedAt: new Date().toISOString(),
    });
    console.log(`[Socket.IO Broadcast] Emitted event: ${event}`);
  }
};

export const broadcastDataChange = (moduleName: string, action: string, data?: any) => {
  broadcastEvent('data_updated', {
    module: moduleName,
    action,
    data,
  });
};
