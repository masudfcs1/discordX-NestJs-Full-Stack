import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ServersService } from '../servers/servers.service';
import { DeveloperRepository } from './developer.repository';
import {
  CreateBotDto,
  CreateDeveloperAppDto,
  CreateSlashCommandDto,
  CreateWebhookDto,
  UpdateDeveloperAppDto,
  UpdateWebhookDto,
} from './dto/developer.dto';

@Injectable()
export class DeveloperService {
  constructor(
    private readonly developerRepository: DeveloperRepository,
    private readonly serversService: ServersService,
  ) {}

  async listApplications(userId: string) {
    return this.developerRepository.listApplications(userId);
  }

  async createApplication(userId: string, dto: CreateDeveloperAppDto) {
    return this.developerRepository.createApplication(userId, dto);
  }

  async updateApplication(id: string, userId: string, dto: UpdateDeveloperAppDto) {
    const app = await this.assertAppOwner(id, userId);
    return this.developerRepository.updateApplication(app.id, dto);
  }

  async deleteApplication(id: string, userId: string) {
    const app = await this.assertAppOwner(id, userId);
    await this.developerRepository.deleteApplication(app.id);
    return { deleted: true, applicationId: id };
  }

  async createBot(applicationId: string, userId: string, dto: CreateBotDto) {
    await this.assertAppOwner(applicationId, userId);
    return this.developerRepository.upsertBot(applicationId, dto);
  }

  async listCommands(applicationId: string, userId: string) {
    await this.assertAppOwner(applicationId, userId);
    return this.developerRepository.listCommands(applicationId);
  }

  async createCommand(applicationId: string, userId: string, dto: CreateSlashCommandDto) {
    await this.assertAppOwner(applicationId, userId);
    return this.developerRepository.createCommand(applicationId, dto);
  }

  async listWebhooks(userId: string) {
    return this.developerRepository.listWebhooks(userId);
  }

  async createWebhook(userId: string, dto: CreateWebhookDto) {
    await this.serversService.assertServerManager(dto.serverId, userId);
    return this.developerRepository.createWebhook(userId, dto);
  }

  async updateWebhook(id: string, userId: string, dto: UpdateWebhookDto) {
    const webhook = await this.developerRepository.findWebhookById(id);
    if (!webhook) throw new NotFoundException('Webhook not found');
    await this.serversService.assertServerManager(webhook.serverId, userId);
    return this.developerRepository.updateWebhook(id, dto);
  }

  async deleteWebhook(id: string, userId: string) {
    const webhook = await this.developerRepository.findWebhookById(id);
    if (!webhook) throw new NotFoundException('Webhook not found');
    await this.serversService.assertServerManager(webhook.serverId, userId);
    await this.developerRepository.deleteWebhook(id);
    return { deleted: true, webhookId: id };
  }

  private async assertAppOwner(id: string, userId: string) {
    const app = await this.developerRepository.findApplicationById(id);
    if (!app) throw new NotFoundException('Developer application not found');
    if (app.ownerId !== userId) throw new ForbiddenException('Not the application owner');
    return app;
  }
}
