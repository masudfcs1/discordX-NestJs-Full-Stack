import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { UpdatePresenceStatusDto, UpdateProfileDto } from './dto/update-profile.dto';
import { ProfilesRepository } from './profiles.repository';

@Injectable()
export class ProfilesService {
  constructor(private readonly profilesRepository: ProfilesRepository) {}

  async getProfile(userId: string) {
    const user = await this.profilesRepository.findByUserId(userId);
    if (!user) {
      throw new NotFoundException('User profile not found');
    }
    return {
      userId: user.id,
      name: user.name,
      createdAt: user.createdAt,
      username: user.profile?.username ?? null,
      displayName: user.profile?.displayName ?? user.name,
      bio: user.profile?.bio ?? null,
      avatarUrl: user.profile?.avatarUrl ?? null,
      bannerUrl: user.profile?.bannerUrl ?? null,
      timezone: user.profile?.timezone ?? null,
      customStatus: user.profile?.customStatus ?? null,
      status: user.profile?.status ?? 'OFFLINE',
      activityText: user.profile?.activityText ?? null,
    };
  }

  async updateMyProfile(userId: string, dto: UpdateProfileDto) {
    try {
      return await this.profilesRepository.upsertProfile(userId, dto);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Username is already taken');
      }
      throw error;
    }
  }

  async updateMyStatus(userId: string, dto: UpdatePresenceStatusDto) {
    return this.profilesRepository.updateStatus(userId, dto);
  }

  async getUserConnections(userId: string) {
    const user = await this.profilesRepository.findByUserId(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return this.profilesRepository.findConnections(userId);
  }
}
