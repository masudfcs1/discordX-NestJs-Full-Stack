import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CreateCallDto, CreateVoiceSessionDto } from './dto/voice.dto';
import { VoiceService } from './voice.service';

@ApiTags('Voice & Calls')
@ApiBearerAuth('JWT-auth')
@Controller()
export class VoiceController {
  constructor(private readonly voiceService: VoiceService) {}

  @Post('voice/sessions')
  @ResponseMessage('Voice session joined')
  @ApiOperation({ summary: 'Create or join an active voice channel session' })
  async createSession(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateVoiceSessionDto) {
    return this.voiceService.createOrJoinSession(user.id, dto);
  }

  @Get('voice/sessions/:sessionId')
  @ResponseMessage('Voice session retrieved')
  async getSession(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.voiceService.getSession(sessionId, user.id);
  }

  @Post('voice/sessions/:sessionId/token')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('SFU media token generated')
  async generateToken(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.voiceService.generateSessionToken(sessionId, user.id);
  }

  @Post('voice/sessions/:sessionId/leave')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Left voice session')
  async leaveSession(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.voiceService.leaveSession(sessionId, user.id);
  }

  @Post('calls')
  @ResponseMessage('Call started')
  @ApiOperation({ summary: 'Start a DM or Group DM voice/video call' })
  async createCall(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateCallDto) {
    return this.voiceService.createCall(user.id, dto);
  }

  @Get('calls/:callId')
  @ResponseMessage('Call retrieved')
  async getCall(
    @Param('callId', ParseUUIDPipe) callId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.voiceService.getCall(callId, user.id);
  }

  @Post('calls/:callId/join')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Joined call')
  async joinCall(
    @Param('callId', ParseUUIDPipe) callId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.voiceService.joinCall(callId, user.id);
  }

  @Post('calls/:callId/leave')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Left call')
  async leaveCall(
    @Param('callId', ParseUUIDPipe) callId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.voiceService.leaveCall(callId, user.id);
  }
}
