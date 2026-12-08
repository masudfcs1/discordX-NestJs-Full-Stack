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
import {
  CreateMessageDto,
  MessageCursorQueryDto,
  MessageReactionDto,
  UpdateMessageDto,
} from './dto/messages.dto';
import { MessagesService } from './messages.service';

@ApiTags('Messages')
@ApiBearerAuth('JWT-auth')
@Controller()
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('channels/:channelId/messages')
  @ResponseMessage('Messages retrieved successfully')
  @ApiOperation({ summary: 'List channel messages with cursor pagination' })
  async listMessages(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: MessageCursorQueryDto,
  ) {
    return this.messagesService.listMessages(channelId, user.id, query);
  }

  @Post('channels/:channelId/messages')
  @ResponseMessage('Message sent successfully')
  @ApiOperation({ summary: 'Send a message to a channel' })
  async createMessage(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateMessageDto,
  ) {
    return this.messagesService.createMessage(channelId, user.id, dto);
  }

  @Get('messages/bookmarks')
  @ResponseMessage('Bookmarked messages retrieved')
  @ApiOperation({ summary: 'List current user bookmarked messages' })
  async listBookmarks(@CurrentUser() user: AuthenticatedUser) {
    return this.messagesService.listBookmarks(user.id);
  }

  @Get('messages/:messageId')
  @ResponseMessage('Message retrieved successfully')
  @ApiOperation({ summary: 'Get message by ID' })
  async getMessage(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.messagesService.getMessage(messageId, user.id);
  }

  @Patch('messages/:messageId')
  @ResponseMessage('Message updated successfully')
  @ApiOperation({ summary: 'Edit a message' })
  async updateMessage(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateMessageDto,
  ) {
    return this.messagesService.updateMessage(messageId, user.id, dto);
  }

  @Delete('messages/:messageId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Message deleted successfully')
  @ApiOperation({ summary: 'Delete a message' })
  async deleteMessage(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.messagesService.deleteMessage(messageId, user.id);
  }

  @Post('messages/:messageId/reactions')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Reaction added')
  @ApiOperation({ summary: 'Add an emoji reaction to a message' })
  async addReaction(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: MessageReactionDto,
  ) {
    return this.messagesService.addReaction(messageId, user.id, dto.emoji);
  }

  @Delete('messages/:messageId/reactions')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Reaction removed')
  @ApiOperation({ summary: 'Remove an emoji reaction from a message' })
  async removeReaction(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Query('emoji') emojiQuery?: string,
    @Body() body?: Partial<MessageReactionDto>,
  ) {
    const emoji = emojiQuery || body?.emoji || '';
    return this.messagesService.removeReaction(messageId, user.id, emoji);
  }

  @Post('messages/:messageId/pin')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Message pinned')
  @ApiOperation({ summary: 'Pin a message in a channel' })
  async pinMessage(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.messagesService.pinMessage(messageId, user.id, true);
  }

  @Delete('messages/:messageId/pin')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Message unpinned')
  @ApiOperation({ summary: 'Unpin a message in a channel' })
  async unpinMessage(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.messagesService.pinMessage(messageId, user.id, false);
  }

  @Post('messages/:messageId/bookmark')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Message bookmarked')
  @ApiOperation({ summary: 'Bookmark a message' })
  async bookmarkMessage(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.messagesService.bookmarkMessage(messageId, user.id);
  }

  @Delete('messages/:messageId/bookmark')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Bookmark removed')
  @ApiOperation({ summary: 'Remove a message bookmark' })
  async removeBookmark(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.messagesService.removeBookmark(messageId, user.id);
  }

  @Post('messages/:messageId/reply')
  @ResponseMessage('Reply sent successfully')
  @ApiOperation({ summary: 'Reply to a message' })
  async replyToMessage(
    @Param('messageId', ParseUUIDPipe) messageId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateMessageDto,
  ) {
    return this.messagesService.replyToMessage(messageId, user.id, dto);
  }
}
