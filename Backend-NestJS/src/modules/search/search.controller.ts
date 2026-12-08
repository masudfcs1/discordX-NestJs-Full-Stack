import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { SearchService } from './search.service';

@ApiTags('Search')
@ApiBearerAuth('JWT-auth')
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get('messages')
  @ResponseMessage('Message search results')
  @ApiOperation({ summary: 'Search messages across joined servers' })
  async searchMessages(
    @CurrentUser() user: AuthenticatedUser,
    @Query('q') q = '',
    @Query('serverId') serverId?: string,
    @Query('channelId') channelId?: string,
  ) {
    return this.searchService.searchMessages(user.id, q, serverId, channelId);
  }

  @Get('servers')
  @ResponseMessage('Server search results')
  @ApiOperation({ summary: 'Search public servers' })
  async searchServers(@Query('q') q = '') {
    return this.searchService.searchServers(q);
  }

  @Get('users')
  @ResponseMessage('User search results')
  @ApiOperation({ summary: 'Search users by name, email, or username' })
  async searchUsers(@Query('q') q = '') {
    return this.searchService.searchUsers(q);
  }
}
