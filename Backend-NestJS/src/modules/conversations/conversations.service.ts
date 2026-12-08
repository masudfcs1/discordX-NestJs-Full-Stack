import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConversationType } from '@prisma/client';
import { ConversationsRepository } from './conversations.repository';
import {
  CreateConversationDto,
  DmCursorQueryDto,
  SendDirectMessageDto,
  UpdateConversationMembersDto,
} from './dto/conversations.dto';

@Injectable()
export class ConversationsService {
  constructor(private readonly conversationsRepository: ConversationsRepository) {}

  async listConversations(userId: string) {
    return this.conversationsRepository.listForUser(userId);
  }

  async createConversation(userId: string, dto: CreateConversationDto) {
    const uniqueIds = Array.from(new Set([userId, ...dto.participantIds]));
    if (uniqueIds.length < 2) {
      throw new BadRequestException('A conversation requires at least two distinct participants');
    }

    if (uniqueIds.length === 2 && !dto.name) {
      const otherId = uniqueIds.find((id) => id !== userId)!;
      const existing = await this.conversationsRepository.findDirectConversationBetween(
        userId,
        otherId,
      );
      if (existing) {
        return existing;
      }
      return this.conversationsRepository.createConversation(ConversationType.DM, uniqueIds);
    }

    return this.conversationsRepository.createConversation(
      ConversationType.GROUP_DM,
      uniqueIds,
      userId,
      dto.name ?? 'Group DM',
    );
  }

  async getConversation(conversationId: string, userId: string) {
    const conv = await this.conversationsRepository.findById(conversationId);
    if (!conv) {
      throw new NotFoundException('Conversation not found');
    }
    const isMember = conv.members.some((m) => m.userId === userId);
    if (!isMember) {
      throw new ForbiddenException('You are not a participant in this conversation');
    }
    return conv;
  }

  async listMessages(conversationId: string, userId: string, query: DmCursorQueryDto) {
    await this.getConversation(conversationId, userId);
    return this.conversationsRepository.listMessages(
      conversationId,
      query.limit ?? 50,
      query.cursor,
    );
  }

  async sendMessage(conversationId: string, userId: string, dto: SendDirectMessageDto) {
    await this.getConversation(conversationId, userId);
    return this.conversationsRepository.createMessage(
      conversationId,
      userId,
      dto.content,
      dto.replyToId,
    );
  }

  async updateMembers(conversationId: string, userId: string, dto: UpdateConversationMembersDto) {
    const conv = await this.getConversation(conversationId, userId);
    if (conv.type !== ConversationType.GROUP_DM) {
      throw new BadRequestException('Cannot modify members of a 1-on-1 DM');
    }
    if (dto.action === 'ADD') {
      await this.conversationsRepository.addMember(conversationId, dto.userId);
    } else {
      await this.conversationsRepository.removeMember(conversationId, dto.userId);
    }
    return this.conversationsRepository.findById(conversationId);
  }

  async deleteConversation(conversationId: string, userId: string) {
    const conv = await this.getConversation(conversationId, userId);
    if (conv.type === ConversationType.GROUP_DM && conv.ownerId && conv.ownerId !== userId) {
      await this.conversationsRepository.removeMember(conversationId, userId);
      return { left: true, conversationId };
    }
    await this.conversationsRepository.deleteConversation(conversationId);
    return { deleted: true, conversationId };
  }
}
