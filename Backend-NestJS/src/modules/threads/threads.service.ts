import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ChannelsService } from '../channels/channels.service';
import { ServersService } from '../servers/servers.service';
import {
  CreateForumPostDto,
  CreateThreadDto,
  UpdateForumPostDto,
  UpdateThreadDto,
} from './dto/threads.dto';
import { ThreadsRepository } from './threads.repository';

@Injectable()
export class ThreadsService {
  constructor(
    private readonly threadsRepository: ThreadsRepository,
    private readonly channelsService: ChannelsService,
    private readonly serversService: ServersService,
  ) {}

  async listThreads(channelId: string, userId: string) {
    await this.channelsService.getChannel(channelId, userId);
    return this.threadsRepository.listThreads(channelId);
  }

  async createThread(channelId: string, userId: string, dto: CreateThreadDto) {
    await this.channelsService.getChannel(channelId, userId);
    return this.threadsRepository.createThread(channelId, userId, dto);
  }

  async getThread(threadId: string, userId: string) {
    const thread = await this.threadsRepository.findThreadById(threadId);
    if (!thread) {
      throw new NotFoundException('Thread not found');
    }
    await this.serversService.assertMembership(thread.channel.serverId, userId);
    return thread;
  }

  async updateThread(threadId: string, userId: string, dto: UpdateThreadDto) {
    const thread = await this.getThread(threadId, userId);
    if (thread.creatorId !== userId) {
      await this.serversService.assertServerManager(thread.channel.serverId, userId);
    }
    return this.threadsRepository.updateThread(threadId, dto);
  }

  async deleteThread(threadId: string, userId: string) {
    const thread = await this.getThread(threadId, userId);
    if (thread.creatorId !== userId) {
      await this.serversService.assertServerManager(thread.channel.serverId, userId);
    }
    await this.threadsRepository.deleteThread(threadId);
    return { deleted: true, threadId };
  }

  async addThreadMessage(threadId: string, userId: string, content: string) {
    const thread = await this.getThread(threadId, userId);
    if (thread.isLocked) {
      throw new ForbiddenException('Thread is locked');
    }
    return this.threadsRepository.addThreadMessage(threadId, userId, content);
  }

  async listPosts(channelId: string, userId: string) {
    await this.channelsService.getChannel(channelId, userId);
    return this.threadsRepository.listPosts(channelId);
  }

  async createPost(channelId: string, userId: string, dto: CreateForumPostDto) {
    await this.channelsService.getChannel(channelId, userId);
    return this.threadsRepository.createPost(channelId, userId, dto);
  }

  async getPost(postId: string, userId: string) {
    const post = await this.threadsRepository.findPostById(postId);
    if (!post) {
      throw new NotFoundException('Forum post not found');
    }
    await this.serversService.assertMembership(post.channel.serverId, userId);
    return post;
  }

  async updatePost(postId: string, userId: string, dto: UpdateForumPostDto) {
    const post = await this.getPost(postId, userId);
    if (post.authorId !== userId) {
      await this.serversService.assertServerManager(post.channel.serverId, userId);
    }
    return this.threadsRepository.updatePost(postId, dto);
  }

  async deletePost(postId: string, userId: string) {
    const post = await this.getPost(postId, userId);
    if (post.authorId !== userId) {
      await this.serversService.assertServerManager(post.channel.serverId, userId);
    }
    await this.threadsRepository.softDeletePost(postId);
    return { deleted: true, postId };
  }

  async addPostComment(postId: string, userId: string, content: string) {
    const post = await this.getPost(postId, userId);
    if (post.isLocked) {
      throw new ForbiddenException('Forum post is locked');
    }
    return this.threadsRepository.addPostComment(postId, userId, content);
  }
}
