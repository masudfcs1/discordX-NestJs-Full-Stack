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
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { ConversationsService } from './conversations.service';
import {
  CreateConversationDto,
  DmCursorQueryDto,
  SendDirectMessageDto,
  UpdateConversationMembersDto,
} from './dto/conversations.dto';

@ApiTags('Conversations')
@ApiBearerAuth('JWT-auth')
@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Get()
  @ResponseMessage('Conversations retrieved successfully')
  @ApiOperation({ summary: 'List DM and Group DM conversations for current user' })
  async list(@CurrentUser() user: AuthenticatedUser) {
    return this.conversationsService.listConversations(user.id);
  }

  @Post()
  @ResponseMessage('Conversation created or retrieved')
  @ApiOperation({ summary: 'Create or open a DM or Group DM conversation' })
  async create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateConversationDto) {
    return this.conversationsService.createConversation(user.id, dto);
  }

  @Get(':conversationId')
  @ResponseMessage('Conversation retrieved successfully')
  @ApiOperation({ summary: 'Get conversation details' })
  async getOne(
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.conversationsService.getConversation(conversationId, user.id);
  }

  @Get(':conversationId/messages')
  @ResponseMessage('Conversation messages retrieved')
  @ApiOperation({ summary: 'List messages in a conversation' })
  async listMessages(
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: DmCursorQueryDto,
  ) {
    return this.conversationsService.listMessages(conversationId, user.id, query);
  }

  @Post(':conversationId/messages')
  @ResponseMessage('Direct message sent')
  @ApiOperation({ summary: 'Send a message in a conversation' })
  async sendMessage(
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SendDirectMessageDto,
  ) {
    return this.conversationsService.sendMessage(conversationId, user.id, dto);
  }

  @Patch(':conversationId/members')
  @ResponseMessage('Conversation members updated')
  @ApiOperation({ summary: 'Add or remove a member in a Group DM' })
  async updateMembers(
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateConversationMembersDto,
  ) {
    return this.conversationsService.updateMembers(conversationId, user.id, dto);
  }

  @Delete(':conversationId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Conversation deleted or left')
  @ApiOperation({ summary: 'Delete or leave a conversation' })
  async remove(
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.conversationsService.deleteConversation(conversationId, user.id);
  }
}
