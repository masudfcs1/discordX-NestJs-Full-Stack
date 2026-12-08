import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { FriendshipStatus } from '@prisma/client';
import { RespondFriendRequestDto, SendFriendRequestDto } from './dto/friends.dto';
import { FriendsRepository } from './friends.repository';

@Injectable()
export class FriendsService {
  constructor(private readonly friendsRepository: FriendsRepository) {}

  async listFriends(userId: string) {
    const [friendships, blocks] = await Promise.all([
      this.friendsRepository.listAcceptedFriends(userId),
      this.friendsRepository.listBlockedUsers(userId),
    ]);

    const friends = friendships.map((f) => {
      const friend = f.requesterId === userId ? f.addressee : f.requester;
      return {
        friendshipId: f.id,
        since: f.updatedAt,
        user: friend,
      };
    });

    return {
      friends,
      blocked: blocks.map((b) => ({
        blockId: b.id,
        blockedAt: b.createdAt,
        user: b.blocked,
      })),
    };
  }

  async listRequests(userId: string) {
    const pending = await this.friendsRepository.listPendingRequests(userId);
    return {
      incoming: pending.filter((r) => r.addresseeId === userId),
      outgoing: pending.filter((r) => r.requesterId === userId),
    };
  }

  async sendRequest(userId: string, dto: SendFriendRequestDto) {
    if (!dto.targetUserId && !dto.email && !dto.username) {
      throw new BadRequestException('Provide targetUserId, email, or username');
    }

    const target = await this.friendsRepository.findTargetUser(dto);
    if (!target) {
      throw new NotFoundException('Target user not found');
    }
    if (target.id === userId) {
      throw new BadRequestException('You cannot send a friend request to yourself');
    }

    const block = await this.friendsRepository.findBlockBetween(userId, target.id);
    if (block) {
      throw new ForbiddenException('Cannot send friend request due to a user block');
    }

    const existing = await this.friendsRepository.findFriendshipBetween(userId, target.id);
    if (existing) {
      if (existing.status === FriendshipStatus.ACCEPTED) {
        throw new ConflictException('You are already friends with this user');
      }
      if (existing.status === FriendshipStatus.PENDING) {
        throw new ConflictException('A friend request is already pending');
      }
      await this.friendsRepository.deleteFriendship(existing.id);
    }

    return this.friendsRepository.createRequest(userId, target.id);
  }

  async respondToRequest(userId: string, requestId: string, dto: RespondFriendRequestDto) {
    const request = await this.friendsRepository.findRequestById(requestId);
    if (!request) {
      throw new NotFoundException('Friend request not found');
    }
    if (request.addresseeId !== userId) {
      throw new ForbiddenException('Only the recipient can respond to this friend request');
    }
    if (request.status !== FriendshipStatus.PENDING) {
      throw new BadRequestException('Friend request has already been handled');
    }

    const nextStatus =
      dto.action === 'ACCEPT' ? FriendshipStatus.ACCEPTED : FriendshipStatus.DECLINED;
    return this.friendsRepository.updateRequestStatus(requestId, nextStatus);
  }

  async removeFriend(userId: string, friendId: string) {
    const existing = await this.friendsRepository.findFriendshipBetween(userId, friendId);
    if (!existing) {
      throw new NotFoundException('Friendship not found');
    }
    await this.friendsRepository.deleteFriendship(existing.id);
    return { removed: true, friendId };
  }

  async blockUser(userId: string, targetUserId: string) {
    if (userId === targetUserId) {
      throw new BadRequestException('You cannot block yourself');
    }
    const target = await this.friendsRepository.findTargetUser({ targetUserId });
    if (!target) {
      throw new NotFoundException('User not found');
    }
    return this.friendsRepository.blockUser(userId, targetUserId);
  }

  async unblockUser(userId: string, targetUserId: string) {
    await this.friendsRepository.unblockUser(userId, targetUserId);
    return { unblocked: true, userId: targetUserId };
  }
}
