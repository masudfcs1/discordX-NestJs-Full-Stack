import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreateServerRoleDto, UpdateServerRoleDto } from './dto/server-roles.dto';

@Injectable()
export class ServerRolesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listByServer(serverId: string) {
    return this.prisma.serverRole.findMany({
      where: { serverId },
      orderBy: { position: 'desc' },
    });
  }

  async create(serverId: string, dto: CreateServerRoleDto) {
    return this.prisma.serverRole.create({
      data: {
        serverId,
        name: dto.name,
        color: dto.color ?? '#99AAB5',
        position: dto.position ?? 1,
        permissions: dto.permissions ?? [],
        mentionable: dto.mentionable ?? true,
      },
    });
  }

  async findById(roleId: string) {
    return this.prisma.serverRole.findUnique({ where: { id: roleId } });
  }

  async update(roleId: string, dto: UpdateServerRoleDto) {
    return this.prisma.serverRole.update({
      where: { id: roleId },
      data: dto,
    });
  }

  async delete(roleId: string) {
    return this.prisma.serverRole.delete({ where: { id: roleId } });
  }

  async assignMemberRoles(memberId: string, roleIds: string[]) {
    return this.prisma.$transaction(async (tx) => {
      await tx.serverMemberRole.deleteMany({ where: { memberId } });
      if (roleIds.length > 0) {
        await tx.serverMemberRole.createMany({
          data: roleIds.map((roleId) => ({ memberId, roleId })),
          skipDuplicates: true,
        });
      }
      return tx.serverMember.findUnique({
        where: { id: memberId },
        include: { memberRoles: { include: { role: true } } },
      });
    });
  }
}
