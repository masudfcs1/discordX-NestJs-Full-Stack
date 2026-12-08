import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { authenticateSocket, TypedSocket } from '../ws-auth.helper';

@WebSocketGateway({
  namespace: '/notifications',
  cors: { origin: true, credentials: true },
})
export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(NotificationsGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async handleConnection(client: TypedSocket): Promise<void> {
    const user = await authenticateSocket(client, this.jwtService, this.configService, this.logger);
    if (user) {
      await client.join(`user:${user.id}`);
    }
  }

  handleDisconnect(client: TypedSocket): void {
    this.logger.debug(`Notification socket disconnected: ${client.id}`);
  }

  emitNotificationNew(userId: string, notification: unknown): void {
    this.server.to(`user:${userId}`).emit('notification:new', notification);
  }

  emitNotificationRead(userId: string, notificationId: string): void {
    this.server.to(`user:${userId}`).emit('notification:read', { notificationId });
  }
}
