import { Injectable } from '@nestjs/common';
import { EventAttendeeStatus } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CreatePollDto, CreateServerEventDto, UpdateServerEventDto } from './dto/events.dto';

@Injectable()
export class EventsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listEvents(serverId: string) {
    return this.prisma.serverEvent.findMany({
      where: { serverId },
      include: {
        creator: { select: { id: true, name: true } },
        _count: { select: { attendees: true } },
      },
      orderBy: { startsAt: 'asc' },
    });
  }

  async createEvent(serverId: string, creatorId: string, dto: CreateServerEventDto) {
    return this.prisma.serverEvent.create({
      data: {
        serverId,
        creatorId,
        channelId: dto.channelId,
        title: dto.title,
        description: dto.description,
        location: dto.location,
        startsAt: new Date(dto.startsAt),
        endsAt: dto.endsAt ? new Date(dto.endsAt) : null,
      },
    });
  }

  async findEventById(eventId: string) {
    return this.prisma.serverEvent.findUnique({ where: { id: eventId } });
  }

  async updateEvent(eventId: string, dto: UpdateServerEventDto) {
    return this.prisma.serverEvent.update({ where: { id: eventId }, data: dto });
  }

  async deleteEvent(eventId: string) {
    return this.prisma.serverEvent.delete({ where: { id: eventId } });
  }

  async attendEvent(eventId: string, userId: string, status: EventAttendeeStatus) {
    return this.prisma.eventAttendee.upsert({
      where: { eventId_userId: { eventId, userId } },
      create: { eventId, userId, status },
      update: { status },
    });
  }

  async createPoll(channelId: string, creatorId: string, dto: CreatePollDto) {
    return this.prisma.poll.create({
      data: {
        channelId,
        creatorId,
        question: dto.question,
        allowMultiple: dto.allowMultiple ?? false,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        options: {
          create: dto.options.map((text, index) => ({ text, position: index })),
        },
      },
      include: {
        options: { orderBy: { position: 'asc' }, include: { _count: { select: { votes: true } } } },
      },
    });
  }

  async findPollById(pollId: string) {
    return this.prisma.poll.findUnique({
      where: { id: pollId },
      include: {
        channel: { select: { id: true, serverId: true } },
        options: {
          orderBy: { position: 'asc' },
          include: { _count: { select: { votes: true } } },
        },
      },
    });
  }

  async votePoll(pollId: string, optionId: string, userId: string, allowMultiple: boolean) {
    return this.prisma.$transaction(async (tx) => {
      if (!allowMultiple) {
        await tx.pollVote.deleteMany({ where: { pollId, userId } });
      }
      return tx.pollVote.upsert({
        where: { pollId_optionId_userId: { pollId, optionId, userId } },
        create: { pollId, optionId, userId },
        update: {},
      });
    });
  }
}
