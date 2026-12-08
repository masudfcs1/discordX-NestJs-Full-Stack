import { Injectable } from '@nestjs/common';
import { ReportStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreateReportDto } from './dto/moderation.dto';

@Injectable()
export class ModerationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async getServerModerationOverview(serverId: string) {
    const [warnings, timeouts, bans, reports] = await Promise.all([
      this.prisma.moderationWarning.findMany({
        where: { serverId },
        include: {
          targetUser: { select: { id: true, name: true } },
          moderator: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      this.prisma.moderationTimeout.findMany({
        where: { serverId, expiresAt: { gt: new Date() } },
        include: {
          targetUser: { select: { id: true, name: true } },
          moderator: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.serverBan.findMany({
        where: { serverId },
        include: {
          user: { select: { id: true, name: true } },
          moderator: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.report.findMany({
        where: { serverId },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
    ]);
    return { warnings, timeouts, bans, reports };
  }

  async createWarning(serverId: string, targetUserId: string, moderatorId: string, reason: string) {
    return this.prisma.moderationWarning.create({
      data: { serverId, targetUserId, moderatorId, reason },
    });
  }

  async createTimeout(
    serverId: string,
    targetUserId: string,
    moderatorId: string,
    reason: string,
    expiresAt: Date,
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.serverMember.updateMany({
        where: { serverId, userId: targetUserId },
        data: { mutedUntil: expiresAt },
      });
      return tx.moderationTimeout.create({
        data: { serverId, targetUserId, moderatorId, reason, expiresAt },
      });
    });
  }

  async banUser(serverId: string, userId: string, moderatorId: string, reason?: string) {
    return this.prisma.$transaction(async (tx) => {
      await tx.serverMember.deleteMany({ where: { serverId, userId } });
      return tx.serverBan.upsert({
        where: { serverId_userId: { serverId, userId } },
        create: { serverId, userId, moderatorId, reason },
        update: { moderatorId, reason },
      });
    });
  }

  async unbanUser(serverId: string, userId: string) {
    return this.prisma.serverBan.deleteMany({ where: { serverId, userId } });
  }

  async listServerAuditLogs(serverId: string) {
    return this.prisma.auditLog.findMany({
      where: { resourceId: serverId },
      include: { actor: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async listReports(reporterId?: string) {
    return this.prisma.report.findMany({
      where: reporterId ? { reporterId } : undefined,
      include: {
        reporter: { select: { id: true, name: true } },
        targetUser: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async createReport(reporterId: string, dto: CreateReportDto) {
    return this.prisma.report.create({
      data: {
        reporterId,
        serverId: dto.serverId,
        targetUserId: dto.targetUserId,
        messageId: dto.messageId,
        reason: dto.reason,
        details: dto.details,
      },
    });
  }

  async updateReport(
    reportId: string,
    resolvedById: string,
    status: ReportStatus,
    resolutionNote?: string,
  ) {
    return this.prisma.report.update({
      where: { id: reportId },
      data: { status, resolvedById, resolutionNote },
    });
  }
}
