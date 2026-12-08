import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma/prisma.service';
import {
  CreateForumPostDto,
  CreateThreadDto,
  UpdateForumPostDto,
  UpdateThreadDto,
} from './dto/threads.dto';

@Injectable()
export class ThreadsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listThreads(channelId: string) {
    return this.prisma.thread.findMany({
      where: { channelId },
      include: {
        creator: { select: { id: true, name: true } },
        _count: { select: { messages: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createThread(channelId: string, creatorId: string, dto: CreateThreadDto) {
    return this.prisma.thread.create({
      data: {
        channelId,
        creatorId,
        name: dto.name,
        parentMessageId: dto.parentMessageId,
      },
      include: {
        creator: { select: { id: true, name: true } },
      },
    });
  }

  async findThreadById(threadId: string) {
    return this.prisma.thread.findUnique({
      where: { id: threadId },
      include: {
        channel: { select: { id: true, serverId: true } },
        creator: { select: { id: true, name: true } },
        messages: {
          where: { deletedAt: null },
          include: {
            author: {
              select: {
                id: true,
                name: true,
                profile: { select: { avatarUrl: true, displayName: true } },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  async updateThread(threadId: string, dto: UpdateThreadDto) {
    return this.prisma.thread.update({ where: { id: threadId }, data: dto });
  }

  async deleteThread(threadId: string) {
    return this.prisma.thread.delete({ where: { id: threadId } });
  }

  async addThreadMessage(threadId: string, authorId: string, content: string) {
    return this.prisma.threadMessage.create({
      data: { threadId, authorId, content },
      include: { author: { select: { id: true, name: true } } },
    });
  }

  async listPosts(channelId: string) {
    return this.prisma.forumPost.findMany({
      where: { channelId, deletedAt: null },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            profile: { select: { avatarUrl: true, displayName: true } },
          },
        },
        _count: { select: { comments: true } },
      },
      orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    });
  }

  async createPost(channelId: string, authorId: string, dto: CreateForumPostDto) {
    return this.prisma.forumPost.create({
      data: {
        channelId,
        authorId,
        title: dto.title,
        content: dto.content,
        tags: dto.tags ?? [],
      },
      include: {
        author: { select: { id: true, name: true } },
      },
    });
  }

  async findPostById(postId: string) {
    return this.prisma.forumPost.findFirst({
      where: { id: postId, deletedAt: null },
      include: {
        channel: { select: { id: true, serverId: true } },
        author: {
          select: {
            id: true,
            name: true,
            profile: { select: { avatarUrl: true, displayName: true } },
          },
        },
        comments: {
          where: { deletedAt: null },
          include: { author: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  async updatePost(postId: string, dto: UpdateForumPostDto) {
    return this.prisma.forumPost.update({ where: { id: postId }, data: dto });
  }

  async softDeletePost(postId: string) {
    return this.prisma.forumPost.update({
      where: { id: postId },
      data: { deletedAt: new Date() },
    });
  }

  async addPostComment(postId: string, authorId: string, content: string) {
    return this.prisma.forumComment.create({
      data: { postId, authorId, content },
      include: { author: { select: { id: true, name: true } } },
    });
  }
}
