import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { hashToken } from '../../common/utils/hash.util';
import { PrismaService } from '../../database/prisma/prisma.service';
import {
  CreateBotDto,
  CreateDeveloperAppDto,
  CreateSlashCommandDto,
  CreateWebhookDto,
  UpdateDeveloperAppDto,
  UpdateWebhookDto,
} from './dto/developer.dto';

@Injectable()
export class DeveloperRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listApplications(ownerId: string) {
    return this.prisma.developerApplication.findMany({
      where: { ownerId },
      include: { bot: true, commands: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createApplication(ownerId: string, dto: CreateDeveloperAppDto) {
    const clientId = `dx_${randomBytes(12).toString('hex')}`;
    const rawSecret = randomBytes(24).toString('hex');
    const app = await this.prisma.developerApplication.create({
      data: {
        ownerId,
        name: dto.name,
        description: dto.description,
        clientId,
        clientSecretHash: hashToken(rawSecret),
        redirectUris: dto.redirectUris ?? [],
      },
    });
    return { ...app, clientSecret: rawSecret };
  }

  async findApplicationById(id: string) {
    return this.prisma.developerApplication.findUnique({
      where: { id },
      include: { bot: true, commands: true },
    });
  }

  async updateApplication(id: string, dto: UpdateDeveloperAppDto) {
    return this.prisma.developerApplication.update({ where: { id }, data: dto });
  }

  async deleteApplication(id: string) {
    return this.prisma.developerApplication.delete({ where: { id } });
  }

  async upsertBot(applicationId: string, dto: CreateBotDto) {
    const rawToken = `dxbot_${randomBytes(24).toString('hex')}`;
    const bot = await this.prisma.botAccount.upsert({
      where: { applicationId },
      create: {
        applicationId,
        username: dto.username,
        isPublic: dto.isPublic ?? false,
        tokenHash: hashToken(rawToken),
      },
      update: {
        username: dto.username,
        isPublic: dto.isPublic ?? false,
      },
    });
    return { ...bot, botToken: rawToken };
  }

  async listCommands(applicationId: string) {
    return this.prisma.slashCommand.findMany({
      where: { applicationId },
      orderBy: { name: 'asc' },
    });
  }

  async createCommand(applicationId: string, dto: CreateSlashCommandDto) {
    return this.prisma.slashCommand.create({
      data: { applicationId, name: dto.name, description: dto.description },
    });
  }

  async listWebhooks(creatorId: string) {
    return this.prisma.webhook.findMany({
      where: { creatorId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createWebhook(creatorId: string, dto: CreateWebhookDto) {
    const token = randomBytes(24).toString('hex');
    return this.prisma.webhook.create({
      data: {
        serverId: dto.serverId,
        channelId: dto.channelId,
        creatorId,
        name: dto.name,
        avatarUrl: dto.avatarUrl,
        token,
      },
    });
  }

  async findWebhookById(id: string) {
    return this.prisma.webhook.findUnique({ where: { id } });
  }

  async updateWebhook(id: string, dto: UpdateWebhookDto) {
    return this.prisma.webhook.update({ where: { id }, data: dto });
  }

  async deleteWebhook(id: string) {
    return this.prisma.webhook.delete({ where: { id } });
  }
}
