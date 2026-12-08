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
  AssignServerMemberRolesDto,
  CreateServerRoleDto,
  UpdateServerRoleDto,
} from './dto/server-roles.dto';
import { ServerRolesService } from './server-roles.service';

@ApiTags('Server Roles')
@ApiBearerAuth('JWT-auth')
@Controller('servers/:serverId')
export class ServerRolesController {
  constructor(private readonly serverRolesService: ServerRolesService) {}

  @Get('roles')
  @ResponseMessage('Server roles retrieved successfully')
  @ApiOperation({ summary: 'List roles in a server' })
  async listRoles(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.serverRolesService.listRoles(serverId, user.id);
  }

  @Post('roles')
  @ResponseMessage('Server role created successfully')
  @ApiOperation({ summary: 'Create a role in a server' })
  async createRole(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateServerRoleDto,
  ) {
    return this.serverRolesService.createRole(serverId, user.id, dto);
  }

  @Patch('roles/:roleId')
  @ResponseMessage('Server role updated successfully')
  @ApiOperation({ summary: 'Update a server role' })
  async updateRole(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateServerRoleDto,
  ) {
    return this.serverRolesService.updateRole(serverId, roleId, user.id, dto);
  }

  @Delete('roles/:roleId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Server role deleted successfully')
  @ApiOperation({ summary: 'Delete a server role' })
  async deleteRole(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('roleId', ParseUUIDPipe) roleId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.serverRolesService.deleteRole(serverId, roleId, user.id);
  }

  @Put('members/:memberId/roles')
  @ResponseMessage('Member roles updated successfully')
  @ApiOperation({ summary: 'Assign roles to a server member' })
  async assignMemberRoles(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AssignServerMemberRolesDto,
  ) {
    return this.serverRolesService.assignMemberRoles(serverId, memberId, user.id, dto.roleIds);
  }
}
