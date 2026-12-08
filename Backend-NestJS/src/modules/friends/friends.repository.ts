import { Injectable } from '@nestjs/common';
import { FriendshipStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';

const FRIEND_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  profile: {
    select: {
      username: true,
      displayName: true,
      avatarUrl: true,
      status: true,
      customStatus: true,
      activityText: true,
    },
  },
};

@Injectable()
export class FriendsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findTargetUser(params: { targetUserId?: string; email?: string; username?: string }) {
    if (params.targetUserId) {
      return this.prisma.user.findFirst({
        where: { id: params.targetUserId, deletedAt: null, isActive: true },
        select: FRIEND_USER_SELECT,
      });
    }
    if (params.email) {
      return this.prisma.user.findFirst({
        where: { email: params.email.toLowerCase(), deletedAt: null, isActive: true },
        select: FRIEND_USER_SELECT,
      });
    }
    if (params.username) {
      return this.prisma.user.findFirst({
        where: {
          deletedAt: null,
          isActive: true,
          profile: { username: params.username },
        },
        select: FRIEND_USER_SELECT,
      });
    }
    return null;
  }

  async findBlockBetween(userA: string, userB: string) {
    return this.prisma.userBlock.findFirst({
      where: {
        OR: [
          { blockerId: userA, blockedId: userB },
          { blockerId: userB, blockedId: userA },
        ],
      },
    });
  }

  async findFriendshipBetween(userA: string, userB: string) {
    return this.prisma.friendship.findFirst({
      where: {
        OR: [
          { requesterId: userA, addresseeId: userB },
          { requesterId: userB, addresseeId: userA },
        ],
      },
    });
  }

  async createRequest(requesterId: string, addresseeId: string) {
    return this.prisma.friendship.create({
      data: { requesterId, addresseeId, status: FriendshipStatus.PENDING },
      include: {
        requester: { select: FRIEND_USER_SELECT },
        addressee: { select: FRIEND_USER_SELECT },
      },
    });
  }

  async findRequestById(requestId: string) {
    return this.prisma.friendship.findUnique({
      where: { id: requestId },
      include: {
        requester: { select: FRIEND_USER_SELECT },
        addressee: { select: FRIEND_USER_SELECT },
      },
    });
  }

  async updateRequestStatus(requestId: string, status: FriendshipStatus) {
    return this.prisma.friendship.update({
      where: { id: requestId },
      data: { status },
      include: {
        requester: { select: FRIEND_USER_SELECT },
        addressee: { select: FRIEND_USER_SELECT },
      },
    });
  }

  async deleteFriendship(id: string) {
    return this.prisma.friendship.delete({ where: { id } });
  }

  async listAcceptedFriends(userId: string) {
    return this.prisma.friendship.findMany({
      where: {
        status: FriendshipStatus.ACCEPTED,
        OR: [{ requesterId: userId }, { addresseeId: userId }],
      },
      include: {
        requester: { select: FRIEND_USER_SELECT },
        addressee: { select: FRIEND_USER_SELECT },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async listPendingRequests(userId: string) {
    return this.prisma.friendship.findMany({
      where: {
        status: FriendshipStatus.PENDING,
        OR: [{ requesterId: userId }, { addresseeId: userId }],
      },
      include: {
        requester: { select: FRIEND_USER_SELECT },
        addressee: { select: FRIEND_USER_SELECT },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async listBlockedUsers(blockerId: string) {
    return this.prisma.userBlock.findMany({
      where: { blockerId },
      include: { blocked: { select: FRIEND_USER_SELECT } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async blockUser(blockerId: string, blockedId: string) {
    return this.prisma.$transaction(async (tx) => {
      await tx.friendship.deleteMany({
        where: {
          OR: [
            { requesterId: blockerId, addresseeId: blockedId },
            { requesterId: blockedId, addresseeId: blockerId },
          ],
        },
      });
      return tx.userBlock.upsert({
        where: { blockerId_blockedId: { blockerId, blockedId } },
        create: { blockerId, blockedId },
        update: {},
      });
    });
  }

  async unblockUser(blockerId: string, blockedId: string) {
    return this.prisma.userBlock.deleteMany({
      where: { blockerId, blockedId },
    });
  }
}
