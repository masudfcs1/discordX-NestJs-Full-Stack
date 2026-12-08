import { Injectable, NotFoundException } from '@nestjs/common';
import { EventAttendeeStatus } from '@prisma/client';
import { ChannelsService } from '../channels/channels.service';
import { ServersService } from '../servers/servers.service';
import { CreatePollDto, CreateServerEventDto, UpdateServerEventDto } from './dto/events.dto';
import { EventsRepository } from './events.repository';

@Injectable()
export class EventsService {
  constructor(
    private readonly eventsRepository: EventsRepository,
    private readonly serversService: ServersService,
    private readonly channelsService: ChannelsService,
  ) {}

  async listEvents(serverId: string, userId: string) {
    await this.serversService.assertMembership(serverId, userId);
    return this.eventsRepository.listEvents(serverId);
  }

  async createEvent(serverId: string, userId: string, dto: CreateServerEventDto) {
    await this.serversService.assertServerManager(serverId, userId);
    return this.eventsRepository.createEvent(serverId, userId, dto);
  }

  async updateEvent(eventId: string, userId: string, dto: UpdateServerEventDto) {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event) throw new NotFoundException('Event not found');
    await this.serversService.assertServerManager(event.serverId, userId);
    return this.eventsRepository.updateEvent(eventId, dto);
  }

  async deleteEvent(eventId: string, userId: string) {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event) throw new NotFoundException('Event not found');
    await this.serversService.assertServerManager(event.serverId, userId);
    await this.eventsRepository.deleteEvent(eventId);
    return { deleted: true, eventId };
  }

  async attendEvent(eventId: string, userId: string, status: EventAttendeeStatus) {
    const event = await this.eventsRepository.findEventById(eventId);
    if (!event) throw new NotFoundException('Event not found');
    await this.serversService.assertMembership(event.serverId, userId);
    return this.eventsRepository.attendEvent(eventId, userId, status);
  }

  async createPoll(channelId: string, userId: string, dto: CreatePollDto) {
    await this.channelsService.getChannel(channelId, userId);
    return this.eventsRepository.createPoll(channelId, userId, dto);
  }

  async getPoll(pollId: string, userId: string) {
    const poll = await this.eventsRepository.findPollById(pollId);
    if (!poll) throw new NotFoundException('Poll not found');
    await this.serversService.assertMembership(poll.channel.serverId, userId);
    return poll;
  }

  async votePoll(pollId: string, userId: string, optionId: string) {
    const poll = await this.getPoll(pollId, userId);
    await this.eventsRepository.votePoll(pollId, optionId, userId, poll.allowMultiple);
    return this.eventsRepository.findPollById(pollId);
  }
}
