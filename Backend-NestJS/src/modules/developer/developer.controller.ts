import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { DeveloperService } from './developer.service';
import {
  CreateBotDto,
  CreateDeveloperAppDto,
  CreateSlashCommandDto,
  CreateWebhookDto,
  UpdateDeveloperAppDto,
  UpdateWebhookDto,
} from './dto/developer.dto';

@ApiTags('Developer & Webhooks')
@ApiBearerAuth('JWT-auth')
@Controller()
export class DeveloperController {
  constructor(private readonly developerService: DeveloperService) {}

  @Get('developer/applications')
  @ResponseMessage('Developer applications retrieved')
  async listApps(@CurrentUser() user: AuthenticatedUser) {
    return this.developerService.listApplications(user.id);
  }

  @Post('developer/applications')
  @ResponseMessage('Developer application created')
  async createApp(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateDeveloperAppDto) {
    return this.developerService.createApplication(user.id, dto);
  }

  @Patch('developer/applications/:applicationId')
  @ResponseMessage('Developer application updated')
  async updateApp(
    @Param('applicationId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateDeveloperAppDto,
  ) {
    return this.developerService.updateApplication(id, user.id, dto);
  }

  @Delete('developer/applications/:applicationId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Developer application deleted')
  async deleteApp(
    @Param('applicationId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.developerService.deleteApplication(id, user.id);
  }

  @Post('developer/applications/:applicationId/bots')
  @ResponseMessage('Bot account configured')
  async createBot(
    @Param('applicationId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateBotDto,
  ) {
    return this.developerService.createBot(id, user.id, dto);
  }

  @Get('developer/applications/:applicationId/commands')
  @ResponseMessage('Slash commands retrieved')
  async listCommands(
    @Param('applicationId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.developerService.listCommands(id, user.id);
  }

  @Post('developer/applications/:applicationId/commands')
  @ResponseMessage('Slash command registered')
  async createCommand(
    @Param('applicationId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateSlashCommandDto,
  ) {
    return this.developerService.createCommand(id, user.id, dto);
  }

  @Get('webhooks')
  @ResponseMessage('Webhooks retrieved')
  async listWebhooks(@CurrentUser() user: AuthenticatedUser) {
    return this.developerService.listWebhooks(user.id);
  }

  @Post('webhooks')
  @ResponseMessage('Webhook created')
  async createWebhook(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateWebhookDto) {
    return this.developerService.createWebhook(user.id, dto);
  }

  @Patch('webhooks/:webhookId')
  @ResponseMessage('Webhook updated')
  async updateWebhook(
    @Param('webhookId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateWebhookDto,
  ) {
    return this.developerService.updateWebhook(id, user.id, dto);
  }

  @Delete('webhooks/:webhookId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Webhook deleted')
  async deleteWebhook(
    @Param('webhookId', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.developerService.deleteWebhook(id, user.id);
  }
}
