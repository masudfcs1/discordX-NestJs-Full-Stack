import { Injectable } from '@nestjs/common';
import { CallStatus, VoiceSessionStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';

@Injectable()
export class VoiceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findActiveSessionByChannel(channelId: string) {
    return this.prisma.voiceSession.findFirst({
      where: { channelId, status: VoiceSessionStatus.ACTIVE },
      include: {
        participants: {
          where: { leftAt: null },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                profile: { select: { avatarUrl: true, displayName: true } },
              },
            },
          },
        },
      },
    });
  }

  async createSession(channelId: string) {
    const roomName = `voice-${channelId}-${Date.now()}`;
    return this.prisma.voiceSession.create({
      data: { channelId, roomName, status: VoiceSessionStatus.ACTIVE },
      include: { participants: true },
    });
  }

  async findSessionById(sessionId: string) {
    return this.prisma.voiceSession.findUnique({
      where: { id: sessionId },
      include: {
        channel: { select: { id: true, serverId: true, name: true } },
        participants: {
          where: { leftAt: null },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                profile: { select: { avatarUrl: true, displayName: true } },
              },
            },
          },
        },
      },
    });
  }

  async joinSession(sessionId: string, userId: string) {
    const active = await this.prisma.voiceParticipant.findFirst({
      where: { sessionId, userId, leftAt: null },
    });
    if (active) return active;
    return this.prisma.voiceParticipant.create({
      data: { sessionId, userId },
    });
  }

  async leaveSession(sessionId: string, userId: string) {
    await this.prisma.voiceParticipant.updateMany({
      where: { sessionId, userId, leftAt: null },
      data: { leftAt: new Date() },
    });
    const remaining = await this.prisma.voiceParticipant.count({
      where: { sessionId, leftAt: null },
    });
    if (remaining === 0) {
      await this.prisma.voiceSession.update({
        where: { id: sessionId },
        data: { status: VoiceSessionStatus.ENDED, endedAt: new Date() },
      });
    }
  }

  async createCall(conversationId: string, initiatorId: string, isVideo: boolean) {
    const roomName = `call-${conversationId}-${Date.now()}`;
    return this.prisma.call.create({
      data: {
        conversationId,
        initiatorId,
        roomName,
        isVideo,
        status: CallStatus.ACTIVE,
        participants: {
          create: { userId: initiatorId },
        },
      },
      include: {
        participants: {
          where: { leftAt: null },
          include: { user: { select: { id: true, name: true } } },
        },
      },
    });
  }

  async findCallById(callId: string) {
    return this.prisma.call.findUnique({
      where: { id: callId },
      include: {
        participants: {
          where: { leftAt: null },
          include: { user: { select: { id: true, name: true } } },
        },
      },
    });
  }

  async joinCall(callId: string, userId: string) {
    const active = await this.prisma.callParticipant.findFirst({
      where: { callId, userId, leftAt: null },
    });
    if (active) return active;
    return this.prisma.callParticipant.create({
      data: { callId, userId },
    });
  }

  async leaveCall(callId: string, userId: string) {
    await this.prisma.callParticipant.updateMany({
      where: { callId, userId, leftAt: null },
      data: { leftAt: new Date() },
    });
    const remaining = await this.prisma.callParticipant.count({
      where: { callId, leftAt: null },
    });
    if (remaining === 0) {
      await this.prisma.call.update({
        where: { id: callId },
        data: { status: CallStatus.ENDED, endedAt: new Date() },
      });
    }
  }
}
