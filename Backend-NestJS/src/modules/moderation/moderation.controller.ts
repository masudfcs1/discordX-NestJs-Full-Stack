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
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import {
  BanUserDto,
  CreateReportDto,
  IssueTimeoutDto,
  IssueWarningDto,
  UpdateReportDto,
} from './dto/moderation.dto';
import { ModerationService } from './moderation.service';

@ApiTags('Moderation')
@ApiBearerAuth('JWT-auth')
@Controller()
export class ModerationController {
  constructor(private readonly moderationService: ModerationService) {}

  @Get('servers/:serverId/moderation')
  @ResponseMessage('Moderation overview retrieved')
  async getOverview(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.moderationService.getModerationOverview(serverId, user.id);
  }

  @Post('servers/:serverId/warnings')
  @ResponseMessage('Warning issued')
  async issueWarning(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: IssueWarningDto,
  ) {
    return this.moderationService.issueWarning(serverId, user.id, dto);
  }

  @Post('servers/:serverId/timeouts')
  @ResponseMessage('Timeout issued')
  async issueTimeout(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: IssueTimeoutDto,
  ) {
    return this.moderationService.issueTimeout(serverId, user.id, dto);
  }

  @Post('servers/:serverId/bans')
  @ResponseMessage('User banned from server')
  async banUser(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: BanUserDto,
  ) {
    return this.moderationService.banUser(serverId, user.id, dto);
  }

  @Delete('servers/:serverId/bans/:userId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('User unbanned from server')
  async unbanUser(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('userId', ParseUUIDPipe) targetUserId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.moderationService.unbanUser(serverId, targetUserId, user.id);
  }

  @Get('servers/:serverId/audit-logs')
  @ResponseMessage('Server audit logs retrieved')
  async getAuditLogs(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.moderationService.getAuditLogs(serverId, user.id);
  }

  @Get('reports')
  @ResponseMessage('Reports retrieved')
  @ApiOperation({ summary: 'List reports (all for admins, own for regular users)' })
  async listReports(@CurrentUser() user: AuthenticatedUser) {
    return this.moderationService.listReports(user);
  }

  @Post('reports')
  @ResponseMessage('Report submitted')
  async createReport(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateReportDto) {
    return this.moderationService.createReport(user.id, dto);
  }

  @Patch('reports/:reportId')
  @ResponseMessage('Report updated')
  async updateReport(
    @Param('reportId', ParseUUIDPipe) reportId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateReportDto,
  ) {
    return this.moderationService.updateReport(reportId, user, dto);
  }
}
