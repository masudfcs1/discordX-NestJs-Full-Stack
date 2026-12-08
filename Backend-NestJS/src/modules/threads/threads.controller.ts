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
  CreateForumPostDto,
  CreateThreadDto,
  CreateThreadMessageDto,
  UpdateForumPostDto,
  UpdateThreadDto,
} from './dto/threads.dto';
import { ThreadsService } from './threads.service';

@ApiTags('Threads & Forums')
@ApiBearerAuth('JWT-auth')
@Controller()
export class ThreadsController {
  constructor(private readonly threadsService: ThreadsService) {}

  @Get('channels/:channelId/threads')
  @ResponseMessage('Threads retrieved')
  @ApiOperation({ summary: 'List threads in a channel' })
  async listThreads(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.threadsService.listThreads(channelId, user.id);
  }

  @Post('channels/:channelId/threads')
  @ResponseMessage('Thread created')
  @ApiOperation({ summary: 'Create a thread in a channel' })
  async createThread(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateThreadDto,
  ) {
    return this.threadsService.createThread(channelId, user.id, dto);
  }

  @Get('threads/:threadId')
  @ResponseMessage('Thread retrieved')
  async getThread(
    @Param('threadId', ParseUUIDPipe) threadId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.threadsService.getThread(threadId, user.id);
  }

  @Patch('threads/:threadId')
  @ResponseMessage('Thread updated')
  async updateThread(
    @Param('threadId', ParseUUIDPipe) threadId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateThreadDto,
  ) {
    return this.threadsService.updateThread(threadId, user.id, dto);
  }

  @Delete('threads/:threadId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Thread deleted')
  async deleteThread(
    @Param('threadId', ParseUUIDPipe) threadId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.threadsService.deleteThread(threadId, user.id);
  }

  @Post('threads/:threadId/messages')
  @ResponseMessage('Thread reply sent')
  async addThreadMessage(
    @Param('threadId', ParseUUIDPipe) threadId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateThreadMessageDto,
  ) {
    return this.threadsService.addThreadMessage(threadId, user.id, dto.content);
  }

  @Get('channels/:channelId/posts')
  @ResponseMessage('Forum posts retrieved')
  @ApiOperation({ summary: 'List forum posts in a forum channel' })
  async listPosts(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.threadsService.listPosts(channelId, user.id);
  }

  @Post('channels/:channelId/posts')
  @ResponseMessage('Forum post created')
  @ApiOperation({ summary: 'Create a forum post' })
  async createPost(
    @Param('channelId', ParseUUIDPipe) channelId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateForumPostDto,
  ) {
    return this.threadsService.createPost(channelId, user.id, dto);
  }

  @Get('posts/:postId')
  @ResponseMessage('Forum post retrieved')
  async getPost(
    @Param('postId', ParseUUIDPipe) postId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.threadsService.getPost(postId, user.id);
  }

  @Patch('posts/:postId')
  @ResponseMessage('Forum post updated')
  async updatePost(
    @Param('postId', ParseUUIDPipe) postId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateForumPostDto,
  ) {
    return this.threadsService.updatePost(postId, user.id, dto);
  }

  @Delete('posts/:postId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Forum post deleted')
  async deletePost(
    @Param('postId', ParseUUIDPipe) postId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.threadsService.deletePost(postId, user.id);
  }

  @Post('posts/:postId/comments')
  @ResponseMessage('Forum comment added')
  async addPostComment(
    @Param('postId', ParseUUIDPipe) postId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateThreadMessageDto,
  ) {
    return this.threadsService.addPostComment(postId, user.id, dto.content);
  }
}
