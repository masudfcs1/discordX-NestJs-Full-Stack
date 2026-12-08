import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { AiService } from './ai.service';
import {
  AiChatDto,
  AiModerationAnalyzeDto,
  AiSuggestionsDto,
  AiSummarizeDto,
  AiTranslateDto,
} from './dto/ai.dto';

@ApiTags('AI Assistant')
@ApiBearerAuth('JWT-auth')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('AI response generated')
  @ApiOperation({ summary: 'Chat with DiscordX AI assistant' })
  async chat(@CurrentUser() user: AuthenticatedUser, @Body() dto: AiChatDto) {
    return this.aiService.chat(user.id, dto);
  }

  @Post('summarize')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Conversation summarized')
  async summarize(@CurrentUser() user: AuthenticatedUser, @Body() dto: AiSummarizeDto) {
    return this.aiService.summarize(user.id, dto);
  }

  @Post('translate')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Message translated')
  async translate(@CurrentUser() user: AuthenticatedUser, @Body() dto: AiTranslateDto) {
    return this.aiService.translate(user.id, dto);
  }

  @Post('message-suggestions')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Reply suggestions generated')
  async suggest(@CurrentUser() user: AuthenticatedUser, @Body() dto: AiSuggestionsDto) {
    return this.aiService.suggestReplies(user.id, dto);
  }

  @Post('moderation/analyze')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Moderation analysis completed')
  async analyze(@CurrentUser() user: AuthenticatedUser, @Body() dto: AiModerationAnalyzeDto) {
    return this.aiService.analyzeModeration(user.id, dto);
  }
}
