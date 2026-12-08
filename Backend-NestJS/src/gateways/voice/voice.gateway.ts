import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { ChannelsService } from '../../modules/channels/channels.service';
import { authenticateSocket, TypedSocket } from '../ws-auth.helper';

@WebSocketGateway({
  namespace: '/voice',
  cors: { origin: true, credentials: true },
})
export class VoiceGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(VoiceGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly channelsService: ChannelsService,
  ) {}

  async handleConnection(client: TypedSocket): Promise<void> {
    await authenticateSocket(client, this.jwtService, this.configService, this.logger);
  }

  handleDisconnect(client: TypedSocket): void {
    const user = client.data.user;
    const channelId = client.data.voiceChannelId;
    if (user && channelId) {
      this.server.to(`voice:${channelId}`).emit('voice:participant-left', {
        channelId,
        userId: user.id,
      });
    }
  }

  @SubscribeMessage('voice:join')
  async handleJoinVoice(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody() payload: { channelId: string },
  ) {
    const user = client.data.user;
    if (!user || !payload?.channelId) return { ok: false };
    try {
      await this.channelsService.getChannel(payload.channelId, user.id);
      await client.join(`voice:${payload.channelId}`);
      client.data.voiceChannelId = payload.channelId;
      this.server.to(`voice:${payload.channelId}`).emit('voice:participant-joined', {
        channelId: payload.channelId,
        userId: user.id,
      });
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unauthorized for voice channel' };
    }
  }

  @SubscribeMessage('voice:leave')
  async handleLeaveVoice(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody() payload: { channelId: string },
  ) {
    const user = client.data.user;
    if (!user || !payload?.channelId) return { ok: false };
    await client.leave(`voice:${payload.channelId}`);
    client.data.voiceChannelId = undefined;
    this.server.to(`voice:${payload.channelId}`).emit('voice:participant-left', {
      channelId: payload.channelId,
      userId: user.id,
    });
    return { ok: true };
  }

  @SubscribeMessage('voice:mute')
  handleMute(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody() payload: { channelId: string },
  ) {
    const user = client.data.user;
    if (!user || !payload?.channelId) return;
    this.server.to(`voice:${payload.channelId}`).emit('voice:mute', {
      channelId: payload.channelId,
      userId: user.id,
      isMuted: true,
    });
  }

  @SubscribeMessage('voice:unmute')
  handleUnmute(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody() payload: { channelId: string },
  ) {
    const user = client.data.user;
    if (!user || !payload?.channelId) return;
    this.server.to(`voice:${payload.channelId}`).emit('voice:unmute', {
      channelId: payload.channelId,
      userId: user.id,
      isMuted: false,
    });
  }
}
