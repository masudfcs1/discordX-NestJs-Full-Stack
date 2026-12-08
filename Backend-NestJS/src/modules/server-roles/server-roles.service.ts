import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ServersService } from '../servers/servers.service';
import { CreateServerRoleDto, UpdateServerRoleDto } from './dto/server-roles.dto';
import { ServerRolesRepository } from './server-roles.repository';

@Injectable()
export class ServerRolesService {
  constructor(
    private readonly serverRolesRepository: ServerRolesRepository,
    private readonly serversService: ServersService,
  ) {}

  async listRoles(serverId: string, userId: string) {
    await this.serversService.assertMembership(serverId, userId);
    return this.serverRolesRepository.listByServer(serverId);
  }

  async createRole(serverId: string, userId: string, dto: CreateServerRoleDto) {
    await this.serversService.assertServerManager(serverId, userId);
    return this.serverRolesRepository.create(serverId, dto);
  }

  async updateRole(serverId: string, roleId: string, userId: string, dto: UpdateServerRoleDto) {
    await this.serversService.assertServerManager(serverId, userId);
    const role = await this.serverRolesRepository.findById(roleId);
    if (!role || role.serverId !== serverId) {
      throw new NotFoundException('Server role not found');
    }
    return this.serverRolesRepository.update(roleId, dto);
  }

  async deleteRole(serverId: string, roleId: string, userId: string) {
    await this.serversService.assertServerManager(serverId, userId);
    const role = await this.serverRolesRepository.findById(roleId);
    if (!role || role.serverId !== serverId) {
      throw new NotFoundException('Server role not found');
    }
    if (role.isDefault) {
      throw new BadRequestException('Cannot delete the default @everyone role');
    }
    await this.serverRolesRepository.delete(roleId);
    return { deleted: true, roleId };
  }

  async assignMemberRoles(serverId: string, memberId: string, userId: string, roleIds: string[]) {
    await this.serversService.assertServerManager(serverId, userId);
    return this.serverRolesRepository.assignMemberRoles(memberId, roleIds);
  }
}
