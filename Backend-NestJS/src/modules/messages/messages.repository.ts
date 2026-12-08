import { Injectable } from '@nestjs/common';
import { MessageType } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreateMessageDto } from './dto/messages.dto';

export const MESSAGE_INCLUDE = {
  author: {
    select: {
      id: true,
      name: true,
      profile: {
        select: {
          username: true,
          displayName: true,
          avatarUrl: true,
          status: true,
        },
      },
    },
  },
  replyTo: {
    select: {
      id: true,
      content: true,
      authorId: true,
      author: {
        select: { id: true, name: true, profile: { select: { displayName: true } } },
      },
    },
  },
  attachments: true,
  reactions: {
    include: {
      user: { select: { id: true, name: true } },
    },
  },
} as const;

@Injectable()
export class MessagesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listByChannel(channelId: string, limit = 50, cursor?: string) {
    const items = await this.prisma.message.findMany({
      where: { channelId, deletedAt: null },
      include: MESSAGE_INCLUDE,
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });

    const hasMore = items.length > limit;
    const sliced = hasMore ? items.slice(0, limit) : items;
    const nextCursor = hasMore ? (sliced[sliced.length - 1]?.id ?? null) : null;

    return {
      items: sliced.reverse(),
      nextCursor,
      hasMore,
    };
  }

  async create(channelId: string, authorId: string, dto: CreateMessageDto) {
    return this.prisma.message.create({
      data: {
        channelId,
        authorId,
        content: dto.content,
        type: dto.replyToId ? MessageType.REPLY : MessageType.DEFAULT,
        replyToId: dto.replyToId,
        ...(dto.attachments?.length
          ? {
              attachments: {
                create: dto.attachments.map((att) => ({
                  url: att.url,
                  filename: att.filename,
                  mimeType: att.mimeType,
                  sizeBytes: att.sizeBytes,
                  fileRecordId: att.fileRecordId,
                })),
              },
            }
          : {}),
      },
      include: MESSAGE_INCLUDE,
    });
  }

  async findById(messageId: string) {
    return this.prisma.message.findFirst({
      where: { id: messageId, deletedAt: null },
      include: {
        ...MESSAGE_INCLUDE,
        channel: { select: { id: true, serverId: true, name: true } },
      },
    });
  }

  async updateContent(messageId: string, content: string) {
    return this.prisma.message.update({
      where: { id: messageId },
      data: { content, isEdited: true, editedAt: new Date() },
      include: MESSAGE_INCLUDE,
    });
  }

  async softDelete(messageId: string) {
    return this.prisma.message.update({
      where: { id: messageId },
      data: { deletedAt: new Date() },
    });
  }

  async addReaction(messageId: string, userId: string, emoji: string) {
    return this.prisma.messageReaction.upsert({
      where: { messageId_userId_emoji: { messageId, userId, emoji } },
      create: { messageId, userId, emoji },
      update: {},
    });
  }

  async removeReaction(messageId: string, userId: string, emoji: string) {
    return this.prisma.messageReaction.deleteMany({
      where: { messageId, userId, emoji },
    });
  }

  async setPinned(messageId: string, isPinned: boolean) {
    return this.prisma.message.update({
      where: { id: messageId },
      data: { isPinned },
      include: MESSAGE_INCLUDE,
    });
  }

  async addBookmark(messageId: string, userId: string) {
    return this.prisma.messageBookmark.upsert({
      where: { messageId_userId: { messageId, userId } },
      create: { messageId, userId },
      update: {},
    });
  }

  async removeBookmark(messageId: string, userId: string) {
    return this.prisma.messageBookmark.deleteMany({
      where: { messageId, userId },
    });
  }

  async listBookmarks(userId: string) {
    return this.prisma.messageBookmark.findMany({
      where: { userId },
      include: {
        message: {
          include: {
            ...MESSAGE_INCLUDE,
            channel: { select: { id: true, name: true, serverId: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
