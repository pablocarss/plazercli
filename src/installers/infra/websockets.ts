import path from 'path';
import type { InstallerFn } from '../../types/installers.js';
import { ensureDir, writeFile } from '../../helpers/filesystem.js';
import { dependencyVersionMap as deps } from '../dependencyVersionMap.js';

export const websocketsInstaller: InstallerFn = async (opts) => {
  const { config, apiDir, envEntries, dependencies } = opts;

  await ensureDir(path.join(apiDir, 'src', 'websockets'));

  envEntries.push(
    { key: 'WEBSOCKET_CORS_ORIGIN', value: 'http://localhost:3000', category: 'WebSockets', comment: 'Allowed CORS origin for WebSocket connections' },
  );

  if (config.backend === 'nestjs') {
    // ── NestJS Gateway ──────────────────────────────────────────────
    await writeFile(path.join(apiDir, 'src', 'websockets', 'events.gateway.ts'), `import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: process.env.WEBSOCKET_CORS_ORIGIN || 'http://localhost:3000',
    credentials: true,
  },
})
export class EventsGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(EventsGateway.name);

  constructor(private readonly configService: ConfigService) {}

  afterInit() {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(\`Client connected: \${client.id}\`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(\`Client disconnected: \${client.id}\`);
  }

  // ── Real-time messaging ──────────────────────────────────────────

  @SubscribeMessage('message')
  handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { room?: string; content: string },
  ) {
    this.logger.debug(\`Message from \${client.id}: \${payload.content}\`);

    if (payload.room) {
      client.to(payload.room).emit('message', {
        senderId: client.id,
        content: payload.content,
        timestamp: new Date().toISOString(),
      });
    } else {
      client.broadcast.emit('message', {
        senderId: client.id,
        content: payload.content,
        timestamp: new Date().toISOString(),
      });
    }

    return { status: 'ok' };
  }

  // ── Notifications ────────────────────────────────────────────────

  @SubscribeMessage('notification')
  handleNotification(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { targetUserId?: string; title: string; body: string },
  ) {
    const notification = {
      title: payload.title,
      body: payload.body,
      timestamp: new Date().toISOString(),
    };

    if (payload.targetUserId) {
      this.server.to(\`user:\${payload.targetUserId}\`).emit('notification', notification);
    } else {
      this.server.emit('notification', notification);
    }

    return { status: 'ok' };
  }

  // ── Room management ──────────────────────────────────────────────

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { room: string },
  ) {
    client.join(payload.room);
    this.logger.log(\`Client \${client.id} joined room \${payload.room}\`);
    client.to(payload.room).emit('roomEvent', {
      type: 'joined',
      clientId: client.id,
      room: payload.room,
    });
    return { status: 'ok', room: payload.room };
  }

  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { room: string },
  ) {
    client.leave(payload.room);
    this.logger.log(\`Client \${client.id} left room \${payload.room}\`);
    client.to(payload.room).emit('roomEvent', {
      type: 'left',
      clientId: client.id,
      room: payload.room,
    });
    return { status: 'ok', room: payload.room };
  }

  // ── Utility: send to specific user or room from anywhere ────────

  sendToUser(userId: string, event: string, data: unknown) {
    this.server.to(\`user:\${userId}\`).emit(event, data);
  }

  sendToRoom(room: string, event: string, data: unknown) {
    this.server.to(room).emit(event, data);
  }

  broadcast(event: string, data: unknown) {
    this.server.emit(event, data);
  }
}
`);

    // ── NestJS Module ───────────────────────────────────────────────
    await writeFile(path.join(apiDir, 'src', 'websockets', 'events.module.ts'), `import { Global, Module } from '@nestjs/common';
import { EventsGateway } from './events.gateway';

@Global()
@Module({
  providers: [EventsGateway],
  exports: [EventsGateway],
})
export class EventsModule {}
`);

    dependencies['@nestjs/websockets'] = deps['@nestjs/websockets'];
    dependencies['@nestjs/platform-socket.io'] = deps['@nestjs/platform-socket.io'];
  } else if (config.backend === 'express') {
    // ── Express + Socket.IO ─────────────────────────────────────────
    await writeFile(path.join(apiDir, 'src', 'websockets', 'socket.ts'), `import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';

let io: Server;

/**
 * Initialize Socket.IO and attach it to the existing HTTP server.
 * Call this once after creating your Express http.createServer().
 *
 * Example:
 *   import http from 'http';
 *   import express from 'express';
 *   import { initSocket } from './websockets/socket.js';
 *
 *   const app = express();
 *   const server = http.createServer(app);
 *   initSocket(server);
 *   server.listen(3001);
 */
export function initSocket(server: HttpServer): Server {
  io = new Server(server, {
    cors: {
      origin: process.env.WEBSOCKET_CORS_ORIGIN || 'http://localhost:3000',
      credentials: true,
    },
  });

  io.on('connection', (socket: Socket) => {
    console.log(\`Client connected: \${socket.id}\`);

    // ── Real-time messaging ────────────────────────────────────────
    socket.on('message', (payload: { room?: string; content: string }) => {
      const message = {
        senderId: socket.id,
        content: payload.content,
        timestamp: new Date().toISOString(),
      };

      if (payload.room) {
        socket.to(payload.room).emit('message', message);
      } else {
        socket.broadcast.emit('message', message);
      }
    });

    // ── Notifications ──────────────────────────────────────────────
    socket.on('notification', (payload: { targetUserId?: string; title: string; body: string }) => {
      const notification = {
        title: payload.title,
        body: payload.body,
        timestamp: new Date().toISOString(),
      };

      if (payload.targetUserId) {
        io.to(\`user:\${payload.targetUserId}\`).emit('notification', notification);
      } else {
        io.emit('notification', notification);
      }
    });

    // ── Room management ────────────────────────────────────────────
    socket.on('joinRoom', (payload: { room: string }) => {
      socket.join(payload.room);
      console.log(\`Client \${socket.id} joined room \${payload.room}\`);
      socket.to(payload.room).emit('roomEvent', {
        type: 'joined',
        clientId: socket.id,
        room: payload.room,
      });
    });

    socket.on('leaveRoom', (payload: { room: string }) => {
      socket.leave(payload.room);
      console.log(\`Client \${socket.id} left room \${payload.room}\`);
      socket.to(payload.room).emit('roomEvent', {
        type: 'left',
        clientId: socket.id,
        room: payload.room,
      });
    });

    // ── Disconnect ─────────────────────────────────────────────────
    socket.on('disconnect', (reason: string) => {
      console.log(\`Client disconnected: \${socket.id} (\${reason})\`);
    });
  });

  return io;
}

/** Get the Socket.IO instance (available after initSocket) */
export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.IO has not been initialized. Call initSocket(server) first.');
  }
  return io;
}

/** Send an event to a specific user room */
export function sendToUser(userId: string, event: string, data: unknown) {
  getIO().to(\`user:\${userId}\`).emit(event, data);
}

/** Send an event to a specific room */
export function sendToRoom(room: string, event: string, data: unknown) {
  getIO().to(room).emit(event, data);
}

/** Broadcast an event to all connected clients */
export function broadcast(event: string, data: unknown) {
  getIO().emit(event, data);
}
`);
  } else {
    // ── Fastify + Socket.IO ─────────────────────────────────────────
    await writeFile(path.join(apiDir, 'src', 'websockets', 'socket.ts'), `import { FastifyInstance } from 'fastify';
import { Server, Socket } from 'socket.io';

let io: Server;

/**
 * Initialize Socket.IO and attach it to the Fastify server instance.
 * Call this once after creating your Fastify server.
 *
 * Example:
 *   import Fastify from 'fastify';
 *   import { initSocket } from './websockets/socket.js';
 *
 *   const server = Fastify();
 *   await server.ready();
 *   initSocket(server);
 *   server.listen({ port: 3001 });
 */
export function initSocket(server: FastifyInstance): Server {
  io = new Server(server.server, {
    cors: {
      origin: process.env.WEBSOCKET_CORS_ORIGIN || 'http://localhost:3000',
      credentials: true,
    },
  });

  io.on('connection', (socket: Socket) => {
    console.log(\`Client connected: \${socket.id}\`);

    // ── Real-time messaging ────────────────────────────────────────
    socket.on('message', (payload: { room?: string; content: string }) => {
      const message = {
        senderId: socket.id,
        content: payload.content,
        timestamp: new Date().toISOString(),
      };

      if (payload.room) {
        socket.to(payload.room).emit('message', message);
      } else {
        socket.broadcast.emit('message', message);
      }
    });

    // ── Notifications ──────────────────────────────────────────────
    socket.on('notification', (payload: { targetUserId?: string; title: string; body: string }) => {
      const notification = {
        title: payload.title,
        body: payload.body,
        timestamp: new Date().toISOString(),
      };

      if (payload.targetUserId) {
        io.to(\`user:\${payload.targetUserId}\`).emit('notification', notification);
      } else {
        io.emit('notification', notification);
      }
    });

    // ── Room management ────────────────────────────────────────────
    socket.on('joinRoom', (payload: { room: string }) => {
      socket.join(payload.room);
      console.log(\`Client \${socket.id} joined room \${payload.room}\`);
      socket.to(payload.room).emit('roomEvent', {
        type: 'joined',
        clientId: socket.id,
        room: payload.room,
      });
    });

    socket.on('leaveRoom', (payload: { room: string }) => {
      socket.leave(payload.room);
      console.log(\`Client \${socket.id} left room \${payload.room}\`);
      socket.to(payload.room).emit('roomEvent', {
        type: 'left',
        clientId: socket.id,
        room: payload.room,
      });
    });

    // ── Disconnect ─────────────────────────────────────────────────
    socket.on('disconnect', (reason: string) => {
      console.log(\`Client disconnected: \${socket.id} (\${reason})\`);
    });
  });

  return io;
}

/** Get the Socket.IO instance (available after initSocket) */
export function getIO(): Server {
  if (!io) {
    throw new Error('Socket.IO has not been initialized. Call initSocket(server) first.');
  }
  return io;
}

/** Send an event to a specific user room */
export function sendToUser(userId: string, event: string, data: unknown) {
  getIO().to(\`user:\${userId}\`).emit(event, data);
}

/** Send an event to a specific room */
export function sendToRoom(room: string, event: string, data: unknown) {
  getIO().to(room).emit(event, data);
}

/** Broadcast an event to all connected clients */
export function broadcast(event: string, data: unknown) {
  getIO().emit(event, data);
}
`);
  }

  // ── Dependencies (all backends) ───────────────────────────────────
  dependencies['socket.io'] = deps['socket.io'];
};
