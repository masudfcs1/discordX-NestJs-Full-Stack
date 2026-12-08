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
  Put,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import {
  CreateChannelDto,
  PutChannelPermissionsDto,
  UpdateChannelDto,
  UpdateChannelPositionDto,
} from './dto/channels.dto';
import { ChannelsService } from './channels.service';

@ApiTags('Channels')
@ApiBearerAuth('JWT-auth')
@Controller()
export class ChannelsController {
  constructor(private readonly channelsService: ChannelsService) {}

  @Get('servers/:serverId/channels')
  @ResponseMessage('Server channels retrieved successfully')
  @ApiOperation({ summary: 'List channels in a server' })
  async listServerChannels(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.channelsService.listServerChannels(serverId, user.id);
  }

  @Post('servers/:serverId/channels')
  @ResponseMessage('Channel created successfully')
  @ApiOperation({ summary: 'Create a channel in a server' })
  async createChannel(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateChannelDto,
  ) {
    return this.channelsService.createChannel(serverId, user.id, dto);
  }

  @Get('channels/:channelId')
  @ResponseMessage('Channel retrieved successfully')
  @ApiOperation({ summary: 'Get channel by ID' })
  async getChannel(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.channelsService.getChannel(channelId, user.id);
  }

  @Patch('channels/:channelId')
  @ResponseMessage('Channel updated successfully')
  @ApiOperation({ summary: 'Update channel settings' })
  async updateChannel(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateChannelDto,
  ) {
    return this.channelsService.updateChannel(channelId, user.id, dto);
  }

  @Patch('channels/:channelId/position')
  @ResponseMessage('Channel position updated')
  @ApiOperation({ summary: 'Update channel sort position' })
  async updatePosition(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateChannelPositionDto,
  ) {
    return this.channelsService.updatePosition(channelId, user.id, dto);
  }

  @Delete('channels/:channelId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Channel deleted successfully')
  @ApiOperation({ summary: 'Delete a channel' })
  async deleteChannel(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.channelsService.deleteChannel(channelId, user.id);
  }

  @Get('channels/:channelId/permissions')
  @ResponseMessage('Channel permissions retrieved')
  @ApiOperation({ summary: 'Get channel permission overrides' })
  async getPermissions(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.channelsService.getPermissions(channelId, user.id);
  }

  @Put('channels/:channelId/permissions')
  @ResponseMessage('Channel permissions updated')
  @ApiOperation({ summary: 'Set channel permission override for a role or user' })
  async putPermissions(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: PutChannelPermissionsDto,
  ) {
    return this.channelsService.putPermissions(channelId, user.id, dto);
  }
}
