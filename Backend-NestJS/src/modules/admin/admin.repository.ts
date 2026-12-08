import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';

@Injectable()
export class AdminRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardStats() {
    const [
      totalUsers,
      activeUsers,
      totalServers,
      totalMessages,
      totalDirectMessages,
      openReports,
      activeVoiceSessions,
    ] = await Promise.all([
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { deletedAt: null, isActive: true } }),
      this.prisma.server.count({ where: { deletedAt: null } }),
      this.prisma.message.count({ where: { deletedAt: null } }),
      this.prisma.directMessage.count({ where: { deletedAt: null } }),
      this.prisma.report.count({ where: { status: 'OPEN' } }),
      this.prisma.voiceSession.count({ where: { status: 'ACTIVE' } }),
    ]);

    return {
      totalUsers,
      activeUsers,
      totalServers,
      totalMessages,
      totalDirectMessages,
      openReports,
      activeVoiceSessions,
    };
  }

  async listUsers() {
    return this.prisma.user.findMany({
      where: { deletedAt: null },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        profile: { select: { username: true, status: true, avatarUrl: true } },
        userRoles: { select: { role: { select: { name: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async listServers() {
    return this.prisma.server.findMany({
      where: { deletedAt: null },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: { select: { members: true, channels: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async listReports() {
    return this.prisma.report.findMany({
      include: {
        reporter: { select: { id: true, name: true } },
        targetUser: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getAnalytics() {
    const [aiUsageCount, subscriptionCount, paymentTotal] = await Promise.all([
      this.prisma.aiUsageRecord.count(),
      this.prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      this.prisma.payment.aggregate({
        _sum: { amountCents: true },
        where: { status: 'SUCCEEDED' },
      }),
    ]);
    return {
      aiUsageCount,
      activeSubscriptions: subscriptionCount,
      totalRevenueCents: paymentTotal._sum.amountCents ?? 0,
    };
  }

  async getSystemSettings() {
    return this.prisma.systemSetting.findMany({ orderBy: { key: 'asc' } });
  }

  async upsertSystemSetting(key: string, value: Prisma.InputJsonValue, updatedById: string) {
    return this.prisma.systemSetting.upsert({
      where: { key },
      create: { key, value, updatedById },
      update: { value, updatedById },
    });
  }
}
