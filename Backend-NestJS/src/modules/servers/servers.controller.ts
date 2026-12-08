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
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CreateInviteDto, CreateServerDto, UpdateServerDto } from './dto/servers.dto';
import { ServersService } from './servers.service';

@ApiTags('Servers')
@ApiBearerAuth('JWT-auth')
@Controller('servers')
export class ServersController {
  constructor(private readonly serversService: ServersService) {}

  @Get()
  @ResponseMessage('Servers retrieved successfully')
  @ApiOperation({ summary: 'List joined servers or discover public servers' })
  async listServers(@CurrentUser() user: AuthenticatedUser, @Query('discover') discover?: string) {
    return this.serversService.listServers(user.id, discover === 'true');
  }

  @Post()
  @ResponseMessage('Server created successfully')
  @ApiOperation({ summary: 'Create a new server' })
  async createServer(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateServerDto) {
    return this.serversService.createServer(user.id, dto);
  }

  @Post('invites/:code/join')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Joined server via invite')
  @ApiOperation({ summary: 'Join a server using an invite code' })
  async joinByInvite(@Param('code') code: string, @CurrentUser() user: AuthenticatedUser) {
    return this.serversService.joinByInvite(code, user.id);
  }

  @Get(':serverId')
  @ResponseMessage('Server retrieved successfully')
  @ApiOperation({ summary: 'Get server details' })
  async getServer(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.serversService.getServer(serverId, user.id);
  }

  @Patch(':serverId')
  @ResponseMessage('Server updated successfully')
  @ApiOperation({ summary: 'Update server settings' })
  async updateServer(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateServerDto,
  ) {
    return this.serversService.updateServer(serverId, user.id, dto);
  }

  @Delete(':serverId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Server deleted successfully')
  @ApiOperation({ summary: 'Delete a server' })
  async deleteServer(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.serversService.deleteServer(serverId, user.id);
  }

  @Post(':serverId/join')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Joined server successfully')
  @ApiOperation({ summary: 'Join a public server' })
  async joinServer(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.serversService.joinServer(serverId, user.id);
  }

  @Post(':serverId/leave')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Left server successfully')
  @ApiOperation({ summary: 'Leave a server' })
  async leaveServer(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.serversService.leaveServer(serverId, user.id);
  }

  @Get(':serverId/members')
  @ResponseMessage('Server members retrieved successfully')
  @ApiOperation({ summary: 'List server members' })
  async listMembers(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.serversService.listMembers(serverId, user.id);
  }

  @Get(':serverId/invites')
  @ResponseMessage('Server invites retrieved successfully')
  @ApiOperation({ summary: 'List server invites' })
  async listInvites(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.serversService.listInvites(serverId, user.id);
  }

  @Post(':serverId/invites')
  @ResponseMessage('Server invite created')
  @ApiOperation({ summary: 'Create a server invite' })
  async createInvite(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateInviteDto,
  ) {
    return this.serversService.createInvite(serverId, user.id, dto);
  }
}
