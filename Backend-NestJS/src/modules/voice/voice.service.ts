import { Injectable, NotFoundException } from '@nestjs/common';
import { createHmac } from 'crypto';
import { ChannelsService } from '../channels/channels.service';
import { ConversationsService } from '../conversations/conversations.service';
import { CreateCallDto, CreateVoiceSessionDto } from './dto/voice.dto';
import { VoiceRepository } from './voice.repository';

@Injectable()
export class VoiceService {
  constructor(
    private readonly voiceRepository: VoiceRepository,
    private readonly channelsService: ChannelsService,
    private readonly conversationsService: ConversationsService,
  ) {}

  async createOrJoinSession(userId: string, dto: CreateVoiceSessionDto) {
    await this.channelsService.getChannel(dto.channelId, userId);
    const existing = await this.voiceRepository.findActiveSessionByChannel(dto.channelId);
    const sessionId = existing
      ? existing.id
      : (await this.voiceRepository.createSession(dto.channelId)).id;
    await this.voiceRepository.joinSession(sessionId, userId);
    return this.voiceRepository.findSessionById(sessionId);
  }

  async getSession(sessionId: string, userId: string) {
    const session = await this.voiceRepository.findSessionById(sessionId);
    if (!session) {
      throw new NotFoundException('Voice session not found');
    }
    await this.channelsService.getChannel(session.channelId, userId);
    return session;
  }

  async generateSessionToken(sessionId: string, userId: string) {
    const session = await this.getSession(sessionId, userId);
    return this.buildLiveKitToken(session.roomName, userId);
  }

  async leaveSession(sessionId: string, userId: string) {
    await this.getSession(sessionId, userId);
    await this.voiceRepository.leaveSession(sessionId, userId);
    return { left: true, sessionId };
  }

  async createCall(userId: string, dto: CreateCallDto) {
    await this.conversationsService.getConversation(dto.conversationId, userId);
    const call = await this.voiceRepository.createCall(
      dto.conversationId,
      userId,
      dto.isVideo ?? false,
    );
    const sfu = this.buildLiveKitToken(call.roomName, userId);
    return { ...call, sfu };
  }

  async getCall(callId: string, userId: string) {
    const call = await this.voiceRepository.findCallById(callId);
    if (!call) {
      throw new NotFoundException('Call not found');
    }
    await this.conversationsService.getConversation(call.conversationId, userId);
    return call;
  }

  async joinCall(callId: string, userId: string) {
    const call = await this.getCall(callId, userId);
    await this.voiceRepository.joinCall(callId, userId);
    const sfu = this.buildLiveKitToken(call.roomName, userId);
    return { callId, joined: true, sfu };
  }

  async leaveCall(callId: string, userId: string) {
    await this.getCall(callId, userId);
    await this.voiceRepository.leaveCall(callId, userId);
    return { left: true, callId };
  }

  private buildLiveKitToken(roomName: string, identity: string) {
    const apiKey = process.env.LIVEKIT_API_KEY || 'devkey';
    const apiSecret = process.env.LIVEKIT_API_SECRET || 'devsecret-change-in-production';
    const livekitUrl = process.env.LIVEKIT_URL || 'wss://localhost:7880';
    const livekitConfigured = Boolean(
      process.env.LIVEKIT_API_KEY && process.env.LIVEKIT_API_SECRET,
    );

    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const now = Math.floor(Date.now() / 1000);
    const payload = Buffer.from(
      JSON.stringify({
        iss: apiKey,
        sub: identity,
        iat: now,
        exp: now + 3600,
        video: { roomJoin: true, room: roomName, canPublish: true, canSubscribe: true },
      }),
    ).toString('base64url');
    const sig = createHmac('sha256', apiSecret).update(`${header}.${payload}`).digest('base64url');

    return {
      token: `${header}.${payload}.${sig}`,
      roomName,
      url: livekitUrl,
      livekitConfigured,
    };
  }
}
