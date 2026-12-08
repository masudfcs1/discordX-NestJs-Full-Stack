import { Injectable } from '@nestjs/common';
import { ConversationType } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';

const MEMBER_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  profile: {
    select: {
      username: true,
      displayName: true,
      avatarUrl: true,
      status: true,
      customStatus: true,
    },
  },
} as const;

@Injectable()
export class ConversationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listForUser(userId: string) {
    return this.prisma.conversation.findMany({
      where: {
        members: { some: { userId } },
      },
      include: {
        members: {
          include: {
            user: { select: MEMBER_USER_SELECT },
          },
        },
        messages: {
          where: { deletedAt: null },
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            sender: { select: { id: true, name: true } },
          },
        },
      },
      orderBy: [{ lastMessageAt: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async findDirectConversationBetween(userA: string, userB: string) {
    return this.prisma.conversation.findFirst({
      where: {
        type: ConversationType.DM,
        AND: [{ members: { some: { userId: userA } } }, { members: { some: { userId: userB } } }],
      },
      include: {
        members: {
          include: {
            user: { select: MEMBER_USER_SELECT },
          },
        },
      },
    });
  }

  async createConversation(
    type: ConversationType,
    memberIds: string[],
    ownerId?: string,
    name?: string,
  ) {
    return this.prisma.conversation.create({
      data: {
        type,
        ownerId,
        name,
        members: {
          create: memberIds.map((id) => ({ userId: id })),
        },
      },
      include: {
        members: {
          include: {
            user: { select: MEMBER_USER_SELECT },
          },
        },
      },
    });
  }

  async findById(conversationId: string) {
    return this.prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        members: {
          include: {
            user: { select: MEMBER_USER_SELECT },
          },
        },
      },
    });
  }

  async listMessages(conversationId: string, limit = 50, cursor?: string) {
    const items = await this.prisma.directMessage.findMany({
      where: { conversationId, deletedAt: null },
      include: {
        sender: { select: MEMBER_USER_SELECT },
        attachments: true,
        replyTo: {
          select: {
            id: true,
            content: true,
            senderId: true,
            sender: { select: { id: true, name: true } },
          },
        },
      },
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

  async createMessage(
    conversationId: string,
    senderId: string,
    content: string,
    replyToId?: string,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const msg = await tx.directMessage.create({
        data: { conversationId, senderId, content, replyToId },
        include: {
          sender: { select: MEMBER_USER_SELECT },
          attachments: true,
        },
      });
      await tx.conversation.update({
        where: { id: conversationId },
        data: { lastMessageAt: new Date() },
      });
      return msg;
    });
  }

  async addMember(conversationId: string, userId: string) {
    return this.prisma.conversationMember.upsert({
      where: { conversationId_userId: { conversationId, userId } },
      create: { conversationId, userId },
      update: {},
    });
  }

  async removeMember(conversationId: string, userId: string) {
    return this.prisma.conversationMember.deleteMany({
      where: { conversationId, userId },
    });
  }

  async deleteConversation(conversationId: string) {
    return this.prisma.conversation.delete({ where: { id: conversationId } });
  }
}
