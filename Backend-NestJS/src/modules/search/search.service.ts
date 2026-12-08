import { Injectable } from '@nestjs/common';
import { SearchRepository } from './search.repository';

@Injectable()
export class SearchService {
  constructor(private readonly searchRepository: SearchRepository) {}

  async searchMessages(userId: string, q: string, serverId?: string, channelId?: string) {
    if (!q.trim()) return [];
    return this.searchRepository.searchMessages(userId, q.trim(), serverId, channelId);
  }

  async searchServers(q: string) {
    return this.searchRepository.searchPublicServers(q.trim());
  }

  async searchUsers(q: string) {
    if (!q.trim()) return [];
    return this.searchRepository.searchUsers(q.trim());
  }
}
