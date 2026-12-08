import { Body, Controller, Get, Param, ParseUUIDPipe, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { UpdatePresenceStatusDto, UpdateProfileDto } from './dto/update-profile.dto';
import { ProfilesService } from './profiles.service';

@ApiTags('Profiles')
@ApiBearerAuth('JWT-auth')
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Patch('me')
  @ResponseMessage('Profile updated successfully')
  @ApiOperation({ summary: 'Update current user profile' })
  async updateMe(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateProfileDto) {
    return this.profilesService.updateMyProfile(user.id, dto);
  }

  @Patch('me/status')
  @ResponseMessage('Presence status updated successfully')
  @ApiOperation({ summary: 'Update current user presence status' })
  async updateMyStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdatePresenceStatusDto,
  ) {
    return this.profilesService.updateMyStatus(user.id, dto);
  }

  @Get(':userId')
  @ResponseMessage('Profile retrieved successfully')
  @ApiOperation({ summary: 'Get user profile by user ID' })
  async getProfile(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.profilesService.getProfile(userId);
  }

  @Get(':userId/connections')
  @ResponseMessage('User connections retrieved successfully')
  @ApiOperation({ summary: 'Get linked external connections for a user' })
  async getConnections(@Param('userId', ParseUUIDPipe) userId: string) {
    return this.profilesService.getUserConnections(userId);
  }
}
