import { type Server as HttpServer } from 'node:http';

import { Server as SocketIOServer } from 'socket.io';

import { env } from '../config';

export const attachRealtimeServer = (httpServer: HttpServer): SocketIOServer => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: env.clientOrigin
    }
  });

  io.on('connection', (socket) => {
    socket.emit('connected', {
      message: 'Socket connected successfully'
    });
  });

  return io;
};
