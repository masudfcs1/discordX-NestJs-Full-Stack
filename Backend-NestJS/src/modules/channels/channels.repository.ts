import { Injectable } from '@nestjs/common';
import { ChannelType } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';
import {
  CreateChannelDto,
  PutChannelPermissionsDto,
  UpdateChannelDto,
  UpdateChannelPositionDto,
} from './dto/channels.dto';

@Injectable()
export class ChannelsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listByServer(serverId: string) {
    return this.prisma.channel.findMany({
      where: { serverId, deletedAt: null },
      include: { category: true, overrides: true },
      orderBy: { position: 'asc' },
    });
  }

  async create(serverId: string, dto: CreateChannelDto) {
    const maxPos = await this.prisma.channel.aggregate({
      where: { serverId, deletedAt: null },
      _max: { position: true },
    });

    return this.prisma.channel.create({
      data: {
        serverId,
        categoryId: dto.categoryId,
        name: dto.name,
        topic: dto.topic,
        type: dto.type ?? ChannelType.TEXT,
        isPrivate: dto.isPrivate ?? false,
        slowModeSeconds: dto.slowModeSeconds ?? 0,
        position: (maxPos._max.position ?? -1) + 1,
      },
    });
  }

  async findById(channelId: string) {
    return this.prisma.channel.findFirst({
      where: { id: channelId, deletedAt: null },
      include: { category: true, overrides: true, server: true },
    });
  }

  async update(channelId: string, dto: UpdateChannelDto) {
    return this.prisma.channel.update({
      where: { id: channelId },
      data: dto,
    });
  }

  async updatePosition(channelId: string, dto: UpdateChannelPositionDto) {
    return this.prisma.channel.update({
      where: { id: channelId },
      data: {
        position: dto.position,
        ...(dto.categoryId !== undefined ? { categoryId: dto.categoryId } : {}),
      },
    });
  }

  async softDelete(channelId: string) {
    return this.prisma.channel.update({
      where: { id: channelId },
      data: { deletedAt: new Date() },
    });
  }

  async getPermissions(channelId: string) {
    return this.prisma.channelPermissionOverride.findMany({
      where: { channelId },
      include: { role: true },
    });
  }

  async upsertPermissionOverride(channelId: string, dto: PutChannelPermissionsDto) {
    if (dto.roleId) {
      return this.prisma.channelPermissionOverride.upsert({
        where: { channelId_roleId: { channelId, roleId: dto.roleId } },
        create: { channelId, roleId: dto.roleId, allow: dto.allow, deny: dto.deny },
        update: { allow: dto.allow, deny: dto.deny },
      });
    }
    return this.prisma.channelPermissionOverride.upsert({
      where: { channelId_userId: { channelId, userId: dto.userId! } },
      create: { channelId, userId: dto.userId, allow: dto.allow, deny: dto.deny },
      update: { allow: dto.allow, deny: dto.deny },
    });
  }
}
