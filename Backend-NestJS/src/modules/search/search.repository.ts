import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma/prisma.service';

@Injectable()
export class SearchRepository {
  constructor(private readonly prisma: PrismaService) {}

  async searchMessages(userId: string, query: string, serverId?: string, channelId?: string) {
    return this.prisma.message.findMany({
      where: {
        deletedAt: null,
        content: { contains: query, mode: 'insensitive' },
        ...(channelId ? { channelId } : {}),
        channel: {
          deletedAt: null,
          ...(serverId ? { serverId } : {}),
          server: {
            deletedAt: null,
            members: { some: { userId } },
          },
        },
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            profile: { select: { avatarUrl: true, displayName: true } },
          },
        },
        channel: { select: { id: true, name: true, serverId: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  async searchPublicServers(query: string) {
    return this.prisma.server.findMany({
      where: {
        deletedAt: null,
        isPublic: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } },
        ],
      },
      include: { _count: { select: { members: true } } },
      take: 25,
    });
  }

  async searchUsers(query: string) {
    return this.prisma.user.findMany({
      where: {
        deletedAt: null,
        isActive: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
          { profile: { username: { contains: query, mode: 'insensitive' } } },
        ],
      },
      select: {
        id: true,
        name: true,
        profile: {
          select: { username: true, displayName: true, avatarUrl: true, status: true },
        },
      },
      take: 25,
    });
  }
}
