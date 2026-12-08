import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { PresenceStatus } from '@prisma/client';
import { Server } from 'socket.io';
import { ProfilesRepository } from '../../modules/profiles/profiles.repository';
import { authenticateSocket, TypedSocket } from '../ws-auth.helper';

@WebSocketGateway({
  namespace: '/presence',
  cors: { origin: true, credentials: true },
})
export class PresenceGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(PresenceGateway.name);
  private readonly userConnections = new Map<string, Set<string>>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly profilesRepository: ProfilesRepository,
  ) {}

  async handleConnection(client: TypedSocket): Promise<void> {
    const user = await authenticateSocket(client, this.jwtService, this.configService, this.logger);
    if (!user) return;

    const sockets = this.userConnections.get(user.id) ?? new Set<string>();
    sockets.add(client.id);
    this.userConnections.set(user.id, sockets);

    await this.profilesRepository.setOnlineStatus(user.id, PresenceStatus.ONLINE);
    this.server.emit('presence:online', { userId: user.id, status: PresenceStatus.ONLINE });
    this.server.emit('presence:updated', { userId: user.id, status: PresenceStatus.ONLINE });
  }

  async handleDisconnect(client: TypedSocket): Promise<void> {
    const user = client.data.user;
    if (!user) return;

    const sockets = this.userConnections.get(user.id);
    if (sockets) {
      sockets.delete(client.id);
      if (sockets.size === 0) {
        this.userConnections.delete(user.id);
        await this.profilesRepository.setOnlineStatus(user.id, PresenceStatus.OFFLINE);
        this.server.emit('presence:offline', { userId: user.id, status: PresenceStatus.OFFLINE });
        this.server.emit('presence:updated', { userId: user.id, status: PresenceStatus.OFFLINE });
      }
    }
  }

  @SubscribeMessage('presence:idle')
  async handleIdle(@ConnectedSocket() client: TypedSocket) {
    return this.updateStatus(client, PresenceStatus.IDLE);
  }

  @SubscribeMessage('presence:dnd')
  async handleDnd(@ConnectedSocket() client: TypedSocket) {
    return this.updateStatus(client, PresenceStatus.DND);
  }

  @SubscribeMessage('presence:online')
  async handleOnline(@ConnectedSocket() client: TypedSocket) {
    return this.updateStatus(client, PresenceStatus.ONLINE);
  }

  @SubscribeMessage('presence:offline')
  async handleOffline(@ConnectedSocket() client: TypedSocket) {
    return this.updateStatus(client, PresenceStatus.OFFLINE);
  }

  private async updateStatus(client: TypedSocket, status: PresenceStatus) {
    const user = client.data.user;
    if (!user) return { ok: false };
    await this.profilesRepository.setOnlineStatus(user.id, status);
    this.server.emit('presence:updated', { userId: user.id, status });
    return { ok: true, status };
  }
}
