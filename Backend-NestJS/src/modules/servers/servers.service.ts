import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateInviteDto, CreateServerDto, UpdateServerDto } from './dto/servers.dto';
import { ServersRepository } from './servers.repository';

@Injectable()
export class ServersService {
  constructor(private readonly serversRepository: ServersRepository) {}

  async listServers(userId: string, discover = false) {
    if (discover) {
      return this.serversRepository.findPublicServers();
    }
    return this.serversRepository.findUserServers(userId);
  }

  async createServer(userId: string, dto: CreateServerDto) {
    return this.serversRepository.createServer(userId, dto);
  }

  async getServer(serverId: string, userId: string) {
    const server = await this.serversRepository.findById(serverId);
    if (!server) {
      throw new NotFoundException('Server not found');
    }
    const membership = await this.serversRepository.findMembership(serverId, userId);
    if (!membership && !server.isPublic) {
      throw new ForbiddenException('You are not a member of this server');
    }
    return server;
  }

  async updateServer(serverId: string, userId: string, dto: UpdateServerDto) {
    const server = await this.assertServerManager(serverId, userId);
    return this.serversRepository.updateServer(server.id, dto);
  }

  async deleteServer(serverId: string, userId: string) {
    const server = await this.serversRepository.findById(serverId);
    if (!server) {
      throw new NotFoundException('Server not found');
    }
    if (server.ownerId !== userId) {
      throw new ForbiddenException('Only the server owner can delete the server');
    }
    await this.serversRepository.softDeleteServer(serverId);
    return { deleted: true, serverId };
  }

  async joinServer(serverId: string, userId: string) {
    const server = await this.serversRepository.findById(serverId);
    if (!server) {
      throw new NotFoundException('Server not found');
    }
    if (!server.isPublic) {
      throw new ForbiddenException('This server requires an invite to join');
    }
    const ban = await this.serversRepository.findBan(serverId, userId);
    if (ban) {
      throw new ForbiddenException('You are banned from this server');
    }
    const existing = await this.serversRepository.findMembership(serverId, userId);
    if (existing) {
      throw new ConflictException('You are already a member of this server');
    }
    return this.serversRepository.addMember(serverId, userId);
  }

  async joinByInvite(code: string, userId: string) {
    const invite = await this.serversRepository.findInviteByCode(code);
    if (!invite || invite.server.deletedAt) {
      throw new NotFoundException('Invalid or expired invite');
    }
    if (invite.expiresAt && invite.expiresAt < new Date()) {
      throw new BadRequestException('Invite has expired');
    }
    if (invite.maxUses && invite.uses >= invite.maxUses) {
      throw new BadRequestException('Invite has reached its maximum uses');
    }
    const ban = await this.serversRepository.findBan(invite.serverId, userId);
    if (ban) {
      throw new ForbiddenException('You are banned from this server');
    }
    const existing = await this.serversRepository.findMembership(invite.serverId, userId);
    if (existing) {
      return { serverId: invite.serverId, alreadyMember: true };
    }
    await this.serversRepository.addMember(invite.serverId, userId);
    await this.serversRepository.incrementInviteUses(invite.id);
    return { serverId: invite.serverId, joined: true };
  }

  async leaveServer(serverId: string, userId: string) {
    const server = await this.serversRepository.findById(serverId);
    if (!server) {
      throw new NotFoundException('Server not found');
    }
    if (server.ownerId === userId) {
      throw new BadRequestException('Server owner cannot leave; delete the server instead');
    }
    const membership = await this.serversRepository.findMembership(serverId, userId);
    if (!membership) {
      throw new NotFoundException('You are not a member of this server');
    }
    await this.serversRepository.removeMember(serverId, userId);
    return { left: true, serverId };
  }

  async listMembers(serverId: string, userId: string) {
    await this.assertMembership(serverId, userId);
    return this.serversRepository.listMembers(serverId);
  }

  async listInvites(serverId: string, userId: string) {
    await this.assertMembership(serverId, userId);
    return this.serversRepository.listInvites(serverId);
  }

  async createInvite(serverId: string, userId: string, dto: CreateInviteDto) {
    await this.assertMembership(serverId, userId);
    return this.serversRepository.createInvite(serverId, userId, dto);
  }

  async assertMembership(serverId: string, userId: string) {
    const server = await this.serversRepository.findById(serverId);
    if (!server) {
      throw new NotFoundException('Server not found');
    }
    const membership = await this.serversRepository.findMembership(serverId, userId);
    if (!membership) {
      throw new ForbiddenException('You are not a member of this server');
    }
    return { server, membership };
  }

  async assertServerManager(serverId: string, userId: string) {
    const { server, membership } = await this.assertMembership(serverId, userId);
    if (server.ownerId === userId) {
      return server;
    }
    const hasPerm = membership.memberRoles.some(
      (mr) =>
        mr.role.permissions.includes('MANAGE_SERVER') ||
        mr.role.permissions.includes('ADMINISTRATOR'),
    );
    if (!hasPerm) {
      throw new ForbiddenException('Insufficient server permissions');
    }
    return server;
  }
}
