import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ChannelsService } from '../channels/channels.service';
import { ServersService } from '../servers/servers.service';
import { CreateMessageDto, MessageCursorQueryDto, UpdateMessageDto } from './dto/messages.dto';
import { MessagesRepository } from './messages.repository';

@Injectable()
export class MessagesService {
  constructor(
    private readonly messagesRepository: MessagesRepository,
    private readonly channelsService: ChannelsService,
    private readonly serversService: ServersService,
  ) {}

  async listMessages(channelId: string, userId: string, query: MessageCursorQueryDto) {
    await this.channelsService.getChannel(channelId, userId);
    return this.messagesRepository.listByChannel(channelId, query.limit ?? 50, query.cursor);
  }

  async createMessage(channelId: string, userId: string, dto: CreateMessageDto) {
    await this.channelsService.getChannel(channelId, userId);
    return this.messagesRepository.create(channelId, userId, dto);
  }

  async getMessage(messageId: string, userId: string) {
    const message = await this.messagesRepository.findById(messageId);
    if (!message) {
      throw new NotFoundException('Message not found');
    }
    await this.serversService.assertMembership(message.channel.serverId, userId);
    return message;
  }

  async updateMessage(messageId: string, userId: string, dto: UpdateMessageDto) {
    const message = await this.getMessage(messageId, userId);
    if (message.authorId !== userId) {
      throw new ForbiddenException('You can only edit your own messages');
    }
    return this.messagesRepository.updateContent(messageId, dto.content);
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await this.getMessage(messageId, userId);
    if (message.authorId !== userId) {
      await this.serversService.assertServerManager(message.channel.serverId, userId);
    }
    await this.messagesRepository.softDelete(messageId);
    return { deleted: true, messageId };
  }

  async addReaction(messageId: string, userId: string, emoji: string) {
    await this.getMessage(messageId, userId);
    return this.messagesRepository.addReaction(messageId, userId, emoji);
  }

  async removeReaction(messageId: string, userId: string, emoji: string) {
    await this.getMessage(messageId, userId);
    await this.messagesRepository.removeReaction(messageId, userId, emoji);
    return { removed: true, messageId, emoji };
  }

  async pinMessage(messageId: string, userId: string, pinned: boolean) {
    const message = await this.getMessage(messageId, userId);
    await this.serversService.assertServerManager(message.channel.serverId, userId);
    return this.messagesRepository.setPinned(messageId, pinned);
  }

  async bookmarkMessage(messageId: string, userId: string) {
    await this.getMessage(messageId, userId);
    return this.messagesRepository.addBookmark(messageId, userId);
  }

  async removeBookmark(messageId: string, userId: string) {
    await this.messagesRepository.removeBookmark(messageId, userId);
    return { removed: true, messageId };
  }

  async listBookmarks(userId: string) {
    return this.messagesRepository.listBookmarks(userId);
  }

  async replyToMessage(messageId: string, userId: string, dto: CreateMessageDto) {
    const parent = await this.getMessage(messageId, userId);
    return this.messagesRepository.create(parent.channelId, userId, {
      ...dto,
      replyToId: messageId,
    });
  }
}
