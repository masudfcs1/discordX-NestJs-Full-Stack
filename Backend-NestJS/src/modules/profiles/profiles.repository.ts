import { Injectable } from '@nestjs/common';
import { PresenceStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';
import { UpdatePresenceStatusDto, UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfilesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string) {
    return this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        profile: true,
      },
    });
  }

  async upsertProfile(userId: string, dto: UpdateProfileDto) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        ...dto,
      },
      update: {
        ...dto,
      },
    });
  }

  async updateStatus(userId: string, dto: UpdatePresenceStatusDto) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        status: dto.status,
        customStatus: dto.customStatus,
        activityText: dto.activityText,
      },
      update: {
        status: dto.status,
        ...(dto.customStatus !== undefined ? { customStatus: dto.customStatus } : {}),
        ...(dto.activityText !== undefined ? { activityText: dto.activityText } : {}),
      },
    });
  }

  async setOnlineStatus(userId: string, status: PresenceStatus) {
    return this.prisma.userProfile.upsert({
      where: { userId },
      create: { userId, status },
      update: { status },
    });
  }

  async findConnections(userId: string) {
    return this.prisma.userConnection.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
