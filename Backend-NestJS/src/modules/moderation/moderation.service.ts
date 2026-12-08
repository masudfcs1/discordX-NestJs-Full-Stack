import { ForbiddenException, Injectable } from '@nestjs/common';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { ServersService } from '../servers/servers.service';
import {
  BanUserDto,
  CreateReportDto,
  IssueTimeoutDto,
  IssueWarningDto,
  UpdateReportDto,
} from './dto/moderation.dto';
import { ModerationRepository } from './moderation.repository';

@Injectable()
export class ModerationService {
  constructor(
    private readonly moderationRepository: ModerationRepository,
    private readonly serversService: ServersService,
  ) {}

  async getModerationOverview(serverId: string, userId: string) {
    await this.serversService.assertServerManager(serverId, userId);
    return this.moderationRepository.getServerModerationOverview(serverId);
  }

  async issueWarning(serverId: string, userId: string, dto: IssueWarningDto) {
    await this.serversService.assertServerManager(serverId, userId);
    return this.moderationRepository.createWarning(serverId, dto.targetUserId, userId, dto.reason);
  }

  async issueTimeout(serverId: string, userId: string, dto: IssueTimeoutDto) {
    await this.serversService.assertServerManager(serverId, userId);
    const expiresAt = new Date(Date.now() + dto.durationMinutes * 60 * 1000);
    return this.moderationRepository.createTimeout(
      serverId,
      dto.targetUserId,
      userId,
      dto.reason,
      expiresAt,
    );
  }

  async banUser(serverId: string, userId: string, dto: BanUserDto) {
    await this.serversService.assertServerManager(serverId, userId);
    return this.moderationRepository.banUser(serverId, dto.userId, userId, dto.reason);
  }

  async unbanUser(serverId: string, targetUserId: string, userId: string) {
    await this.serversService.assertServerManager(serverId, userId);
    await this.moderationRepository.unbanUser(serverId, targetUserId);
    return { unbanned: true, userId: targetUserId };
  }

  async getAuditLogs(serverId: string, userId: string) {
    await this.serversService.assertServerManager(serverId, userId);
    return this.moderationRepository.listServerAuditLogs(serverId);
  }

  async listReports(actor: AuthenticatedUser) {
    const isAdmin = actor.roles.includes('ADMIN') || actor.roles.includes('SUPER_ADMIN');
    return this.moderationRepository.listReports(isAdmin ? undefined : actor.id);
  }

  async createReport(userId: string, dto: CreateReportDto) {
    return this.moderationRepository.createReport(userId, dto);
  }

  async updateReport(reportId: string, actor: AuthenticatedUser, dto: UpdateReportDto) {
    const isAdmin = actor.roles.includes('ADMIN') || actor.roles.includes('SUPER_ADMIN');
    if (!isAdmin) {
      throw new ForbiddenException('Only platform administrators can resolve reports');
    }
    return this.moderationRepository.updateReport(
      reportId,
      actor.id,
      dto.status,
      dto.resolutionNote,
    );
  }
}
