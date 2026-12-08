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
import { ConversationsService } from '../../modules/conversations/conversations.service';
import { MessagesService } from '../../modules/messages/messages.service';
import { authenticateSocket, TypedSocket } from '../ws-auth.helper';

@WebSocketGateway({
  namespace: '/messaging',
  cors: { origin: true, credentials: true },
})
export class MessagingGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(MessagingGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly channelsService: ChannelsService,
    private readonly conversationsService: ConversationsService,
    private readonly messagesService: MessagesService,
  ) {}

  async handleConnection(client: TypedSocket): Promise<void> {
    const user = await authenticateSocket(client, this.jwtService, this.configService, this.logger);
    if (user) {
      await client.join(`user:${user.id}`);
    }
  }

  handleDisconnect(client: TypedSocket): void {
    this.logger.debug(`Messaging socket disconnected: ${client.id}`);
  }

  @SubscribeMessage('channel:join')
  async handleJoinChannel(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody() payload: { channelId: string },
  ) {
    const user = client.data.user;
    if (!user || !payload?.channelId) return { ok: false };
    try {
      await this.channelsService.getChannel(payload.channelId, user.id);
      await client.join(`channel:${payload.channelId}`);
      return { ok: true, channelId: payload.channelId };
    } catch {
      return { ok: false, error: 'Unauthorized for channel' };
    }
  }

  @SubscribeMessage('channel:leave')
  async handleLeaveChannel(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody() payload: { channelId: string },
  ) {
    if (!payload?.channelId) return { ok: false };
    await client.leave(`channel:${payload.channelId}`);
    return { ok: true };
  }

  @SubscribeMessage('conversation:join')
  async handleJoinConversation(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody() payload: { conversationId: string },
  ) {
    const user = client.data.user;
    if (!user || !payload?.conversationId) return { ok: false };
    try {
      await this.conversationsService.getConversation(payload.conversationId, user.id);
      await client.join(`conversation:${payload.conversationId}`);
      return { ok: true, conversationId: payload.conversationId };
    } catch {
      return { ok: false, error: 'Unauthorized for conversation' };
    }
  }

  @SubscribeMessage('message:send')
  async handleSendMessage(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody()
    payload: { channelId?: string; conversationId?: string; content: string; replyToId?: string },
  ) {
    const user = client.data.user;
    if (!user || !payload?.content?.trim()) return { ok: false };

    if (payload.channelId) {
      const msg = await this.messagesService.createMessage(payload.channelId, user.id, {
        content: payload.content,
        replyToId: payload.replyToId,
      });
      this.server.to(`channel:${payload.channelId}`).emit('message:created', {
        channelId: payload.channelId,
        message: msg,
      });
      return { ok: true, message: msg };
    }

    if (payload.conversationId) {
      const dm = await this.conversationsService.sendMessage(payload.conversationId, user.id, {
        content: payload.content,
        replyToId: payload.replyToId,
      });
      this.server.to(`conversation:${payload.conversationId}`).emit('message:created', {
        conversationId: payload.conversationId,
        message: dm,
      });
      return { ok: true, message: dm };
    }

    return { ok: false };
  }

  @SubscribeMessage('message:typing')
  handleTyping(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody() payload: { channelId?: string; conversationId?: string; isTyping: boolean },
  ) {
    const user = client.data.user;
    if (!user) return;
    if (payload?.channelId) {
      client.to(`channel:${payload.channelId}`).emit('message:typing', {
        channelId: payload.channelId,
        userId: user.id,
        isTyping: payload.isTyping,
      });
    } else if (payload?.conversationId) {
      client.to(`conversation:${payload.conversationId}`).emit('message:typing', {
        conversationId: payload.conversationId,
        userId: user.id,
        isTyping: payload.isTyping,
      });
    }
  }

  @SubscribeMessage('message:read')
  handleRead(
    @ConnectedSocket() client: TypedSocket,
    @MessageBody() payload: { channelId?: string; conversationId?: string; messageId: string },
  ) {
    const user = client.data.user;
    if (!user) return;
    const targetRoom = payload.channelId
      ? `channel:${payload.channelId}`
      : payload.conversationId
        ? `conversation:${payload.conversationId}`
        : null;
    if (targetRoom) {
      client.to(targetRoom).emit('message:read', {
        ...payload,
        userId: user.id,
        readAt: new Date().toISOString(),
      });
    }
  }

  emitMessageUpdated(channelId: string, message: unknown): void {
    this.server.to(`channel:${channelId}`).emit('message:updated', { channelId, message });
  }

  emitMessageDeleted(channelId: string, messageId: string): void {
    this.server.to(`channel:${channelId}`).emit('message:deleted', { channelId, messageId });
  }

  emitReactionAdded(channelId: string, payload: unknown): void {
    this.server.to(`channel:${channelId}`).emit('message:reaction-added', payload);
  }

  emitReactionRemoved(channelId: string, payload: unknown): void {
    this.server.to(`channel:${channelId}`).emit('message:reaction-removed', payload);
  }
}
