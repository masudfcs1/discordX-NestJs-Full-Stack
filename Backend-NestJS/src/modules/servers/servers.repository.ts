import { Injectable } from '@nestjs/common';
import { ChannelType } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreateInviteDto, CreateServerDto, UpdateServerDto } from './dto/servers.dto';

@Injectable()
export class ServersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createServer(ownerId: string, dto: CreateServerDto) {
    return this.prisma.$transaction(async (tx) => {
      const server = await tx.server.create({
        data: {
          name: dto.name,
          description: dto.description,
          iconUrl: dto.iconUrl,
          isPublic: dto.isPublic ?? false,
          ownerId,
        },
      });

      const everyoneRole = await tx.serverRole.create({
        data: {
          serverId: server.id,
          name: '@everyone',
          color: '#99AAB5',
          position: 0,
          isDefault: true,
          permissions: ['VIEW_CHANNELS', 'SEND_MESSAGES', 'READ_MESSAGE_HISTORY', 'CONNECT_VOICE'],
        },
      });

      const member = await tx.serverMember.create({
        data: {
          serverId: server.id,
          userId: ownerId,
        },
      });

      await tx.serverMemberRole.create({
        data: {
          memberId: member.id,
          roleId: everyoneRole.id,
        },
      });

      const textCategory = await tx.channelCategory.create({
        data: {
          serverId: server.id,
          name: 'Text Channels',
          position: 0,
        },
      });

      const voiceCategory = await tx.channelCategory.create({
        data: {
          serverId: server.id,
          name: 'Voice Channels',
          position: 1,
        },
      });

      await tx.channel.createMany({
        data: [
          {
            serverId: server.id,
            categoryId: textCategory.id,
            name: 'general',
            topic: 'General discussion',
            type: ChannelType.TEXT,
            position: 0,
          },
          {
            serverId: server.id,
            categoryId: voiceCategory.id,
            name: 'General',
            type: ChannelType.VOICE,
            position: 0,
          },
        ],
      });

      return tx.server.findUnique({
        where: { id: server.id },
        include: {
          channels: { where: { deletedAt: null }, orderBy: { position: 'asc' } },
          categories: { orderBy: { position: 'asc' } },
          roles: { orderBy: { position: 'asc' } },
          _count: { select: { members: true } },
        },
      });
    });
  }

  async findUserServers(userId: string) {
    return this.prisma.server.findMany({
      where: {
        deletedAt: null,
        members: { some: { userId } },
      },
      include: {
        _count: { select: { members: true, channels: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findPublicServers() {
    return this.prisma.server.findMany({
      where: {
        deletedAt: null,
        isPublic: true,
      },
      include: {
        _count: { select: { members: true, channels: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async findById(serverId: string) {
    return this.prisma.server.findFirst({
      where: { id: serverId, deletedAt: null },
      include: {
        categories: { orderBy: { position: 'asc' } },
        channels: {
          where: { deletedAt: null },
          orderBy: { position: 'asc' },
        },
        roles: { orderBy: { position: 'desc' } },
        _count: { select: { members: true } },
      },
    });
  }

  async findMembership(serverId: string, userId: string) {
    return this.prisma.serverMember.findUnique({
      where: { serverId_userId: { serverId, userId } },
      include: {
        memberRoles: { include: { role: true } },
      },
    });
  }

  async findBan(serverId: string, userId: string) {
    return this.prisma.serverBan.findUnique({
      where: { serverId_userId: { serverId, userId } },
    });
  }

  async addMember(serverId: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const member = await tx.serverMember.create({
        data: { serverId, userId },
      });
      const defaultRole = await tx.serverRole.findFirst({
        where: { serverId, isDefault: true },
      });
      if (defaultRole) {
        await tx.serverMemberRole.create({
          data: { memberId: member.id, roleId: defaultRole.id },
        });
      }
      return member;
    });
  }

  async removeMember(serverId: string, userId: string) {
    return this.prisma.serverMember.delete({
      where: { serverId_userId: { serverId, userId } },
    });
  }

  async updateServer(serverId: string, dto: UpdateServerDto) {
    return this.prisma.server.update({
      where: { id: serverId },
      data: dto,
    });
  }

  async softDeleteServer(serverId: string) {
    return this.prisma.server.update({
      where: { id: serverId },
      data: { deletedAt: new Date() },
    });
  }

  async listMembers(serverId: string) {
    return this.prisma.serverMember.findMany({
      where: { serverId },
      include: {
        user: {
          select: {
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
                activityText: true,
              },
            },
          },
        },
        memberRoles: {
          include: {
            role: true,
          },
        },
      },
      orderBy: { joinedAt: 'asc' },
    });
  }

  async listInvites(serverId: string) {
    return this.prisma.serverInvite.findMany({
      where: { serverId },
      include: {
        creator: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createInvite(serverId: string, creatorId: string, dto: CreateInviteDto) {
    const code = randomBytes(4).toString('hex');
    const expiresAt = dto.expiresInHours
      ? new Date(Date.now() + dto.expiresInHours * 3600 * 1000)
      : null;

    return this.prisma.serverInvite.create({
      data: {
        serverId,
        creatorId,
        code,
        maxUses: dto.maxUses,
        expiresAt,
      },
    });
  }

  async findInviteByCode(code: string) {
    return this.prisma.serverInvite.findUnique({
      where: { code },
      include: { server: true },
    });
  }

  async incrementInviteUses(inviteId: string) {
    return this.prisma.serverInvite.update({
      where: { id: inviteId },
      data: { uses: { increment: 1 } },
    });
  }
}
