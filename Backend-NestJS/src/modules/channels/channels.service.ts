import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ServersService } from '../servers/servers.service';
import {
  CreateChannelDto,
  PutChannelPermissionsDto,
  UpdateChannelDto,
  UpdateChannelPositionDto,
} from './dto/channels.dto';
import { ChannelsRepository } from './channels.repository';

@Injectable()
export class ChannelsService {
  constructor(
    private readonly channelsRepository: ChannelsRepository,
    private readonly serversService: ServersService,
  ) {}

  async listServerChannels(serverId: string, userId: string) {
    await this.serversService.assertMembership(serverId, userId);
    return this.channelsRepository.listByServer(serverId);
  }

  async createChannel(serverId: string, userId: string, dto: CreateChannelDto) {
    await this.serversService.assertServerManager(serverId, userId);
    return this.channelsRepository.create(serverId, dto);
  }

  async getChannel(channelId: string, userId: string) {
    const channel = await this.channelsRepository.findById(channelId);
    if (!channel) {
      throw new NotFoundException('Channel not found');
    }
    await this.serversService.assertMembership(channel.serverId, userId);
    return channel;
  }

  async updateChannel(channelId: string, userId: string, dto: UpdateChannelDto) {
    const channel = await this.channelsRepository.findById(channelId);
    if (!channel) {
      throw new NotFoundException('Channel not found');
    }
    await this.serversService.assertServerManager(channel.serverId, userId);
    return this.channelsRepository.update(channelId, dto);
  }

  async updatePosition(channelId: string, userId: string, dto: UpdateChannelPositionDto) {
    const channel = await this.channelsRepository.findById(channelId);
    if (!channel) {
      throw new NotFoundException('Channel not found');
    }
    await this.serversService.assertServerManager(channel.serverId, userId);
    return this.channelsRepository.updatePosition(channelId, dto);
  }

  async deleteChannel(channelId: string, userId: string) {
    const channel = await this.channelsRepository.findById(channelId);
    if (!channel) {
      throw new NotFoundException('Channel not found');
    }
    await this.serversService.assertServerManager(channel.serverId, userId);
    await this.channelsRepository.softDelete(channelId);
    return { deleted: true, channelId };
  }

  async getPermissions(channelId: string, userId: string) {
    const channel = await this.channelsRepository.findById(channelId);
    if (!channel) {
      throw new NotFoundException('Channel not found');
    }
    await this.serversService.assertMembership(channel.serverId, userId);
    return this.channelsRepository.getPermissions(channelId);
  }

  async putPermissions(channelId: string, userId: string, dto: PutChannelPermissionsDto) {
    if (!dto.roleId && !dto.userId) {
      throw new BadRequestException('Either roleId or userId is required');
    }
    const channel = await this.channelsRepository.findById(channelId);
    if (!channel) {
      throw new NotFoundException('Channel not found');
    }
    await this.serversService.assertServerManager(channel.serverId, userId);
    return this.channelsRepository.upsertPermissionOverride(channelId, dto);
  }
}
