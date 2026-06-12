import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from './env';
import { logger } from '../utils/logger';
import { TokenPayload } from '../types';

let io: Server;
const userSockets = new Map<string, string[]>();

export function initializeSocket(server: HttpServer): Server {
  io = new Server(server, {
    cors: {
      origin: env.FRONTEND_URL,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.use((socket: Socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;

    if (!token) {
      return next(new Error('Authentication error: Token missing'));
    }

    try {
      const tokenStr = typeof token === 'string' && token.startsWith('Bearer ') 
        ? token.split(' ')[1] 
        : token;

      const decoded = jwt.verify(tokenStr, env.JWT_SECRET) as TokenPayload;
      socket.data = { userId: decoded.userId };
      next();
    } catch (err) {
      return next(new Error('Authentication error: Token invalid'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const userId = socket.data.userId;
    logger.debug(`🔌 Socket connected: ${socket.id} for user ${userId}`);

    const sockets = userSockets.get(userId) || [];
    sockets.push(socket.id);
    userSockets.set(userId, sockets);

    socket.on('disconnect', () => {
      logger.debug(`🔌 Socket disconnected: ${socket.id} for user ${userId}`);
      const sockets = userSockets.get(userId) || [];
      const index = sockets.indexOf(socket.id);
      if (index > -1) {
        sockets.splice(index, 1);
      }
      if (sockets.length === 0) {
        userSockets.delete(userId);
      } else {
        userSockets.set(userId, sockets);
      }
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.io not initialized');
  }
  return io;
}

export function sendToUser(userId: string, event: string, data: any): void {
  const sockets = userSockets.get(userId);
  if (sockets && sockets.length > 0) {
    sockets.forEach((socketId) => {
      io.to(socketId).emit(event, data);
    });
  }
}

export function broadcast(event: string, data: any): void {
  if (io) {
    io.emit(event, data);
  }
}
