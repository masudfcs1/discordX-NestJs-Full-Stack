import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import {
  AttendEventDto,
  CreatePollDto,
  CreateServerEventDto,
  UpdateServerEventDto,
  VotePollDto,
} from './dto/events.dto';
import { EventsService } from './events.service';

@ApiTags('Events & Polls')
@ApiBearerAuth('JWT-auth')
@Controller()
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Get('servers/:serverId/events')
  @ResponseMessage('Server events retrieved')
  async listEvents(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.eventsService.listEvents(serverId, user.id);
  }

  @Post('servers/:serverId/events')
  @ResponseMessage('Server event created')
  async createEvent(
    @Param('serverId', ParseUUIDPipe) serverId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateServerEventDto,
  ) {
    return this.eventsService.createEvent(serverId, user.id, dto);
  }

  @Patch('events/:eventId')
  @ResponseMessage('Server event updated')
  async updateEvent(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateServerEventDto,
  ) {
    return this.eventsService.updateEvent(eventId, user.id, dto);
  }

  @Delete('events/:eventId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Server event deleted')
  async deleteEvent(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.eventsService.deleteEvent(eventId, user.id);
  }

  @Post('events/:eventId/attend')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Event attendance updated')
  async attendEvent(
    @Param('eventId', ParseUUIDPipe) eventId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AttendEventDto,
  ) {
    return this.eventsService.attendEvent(eventId, user.id, dto.status);
  }

  @Post('channels/:channelId/polls')
  @ResponseMessage('Poll created')
  @ApiOperation({ summary: 'Create a poll in a channel' })
  async createPoll(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePollDto,
  ) {
    return this.eventsService.createPoll(channelId, user.id, dto);
  }

  @Get('polls/:pollId')
  @ResponseMessage('Poll retrieved')
  async getPoll(
    @Param('pollId', ParseUUIDPipe) pollId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.eventsService.getPoll(pollId, user.id);
  }

  @Post('polls/:pollId/vote')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Vote recorded')
  async votePoll(
    @Param('pollId', ParseUUIDPipe) pollId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: VotePollDto,
  ) {
    return this.eventsService.votePoll(pollId, user.id, dto.optionId);
  }
}
