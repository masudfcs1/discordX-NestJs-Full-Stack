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
import { RespondFriendRequestDto, SendFriendRequestDto } from './dto/friends.dto';
import { FriendsService } from './friends.service';

@ApiTags('Friends')
@ApiBearerAuth('JWT-auth')
@Controller('friends')
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  @Get()
  @ResponseMessage('Friends retrieved successfully')
  @ApiOperation({ summary: 'List accepted friends and blocked users' })
  async listFriends(@CurrentUser() user: AuthenticatedUser) {
    return this.friendsService.listFriends(user.id);
  }

  @Get('requests')
  @ResponseMessage('Friend requests retrieved successfully')
  @ApiOperation({ summary: 'List incoming and outgoing friend requests' })
  async listRequests(@CurrentUser() user: AuthenticatedUser) {
    return this.friendsService.listRequests(user.id);
  }

  @Post('requests')
  @ResponseMessage('Friend request sent')
  @ApiOperation({ summary: 'Send a friend request by userId, email, or username' })
  async sendRequest(@CurrentUser() user: AuthenticatedUser, @Body() dto: SendFriendRequestDto) {
    return this.friendsService.sendRequest(user.id, dto);
  }

  @Patch('requests/:requestId')
  @ResponseMessage('Friend request updated')
  @ApiOperation({ summary: 'Accept or decline a friend request' })
  async respondToRequest(
    @CurrentUser() user: AuthenticatedUser,
    @Param('requestId', ParseUUIDPipe) requestId: string,
    @Body() dto: RespondFriendRequestDto,
  ) {
    return this.friendsService.respondToRequest(user.id, requestId, dto);
  }

  @Delete(':friendId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Friend removed')
  @ApiOperation({ summary: 'Remove a friend' })
  async removeFriend(
    @CurrentUser() user: AuthenticatedUser,
    @Param('friendId', ParseUUIDPipe) friendId: string,
  ) {
    return this.friendsService.removeFriend(user.id, friendId);
  }

  @Post(':userId/block')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('User blocked')
  @ApiOperation({ summary: 'Block a user' })
  async blockUser(
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId', ParseUUIDPipe) targetUserId: string,
  ) {
    return this.friendsService.blockUser(user.id, targetUserId);
  }

  @Delete(':userId/block')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('User unblocked')
  @ApiOperation({ summary: 'Unblock a user' })
  async unblockUser(
    @CurrentUser() user: AuthenticatedUser,
    @Param('userId', ParseUUIDPipe) targetUserId: string,
  ) {
    return this.friendsService.unblockUser(user.id, targetUserId);
  }
}
