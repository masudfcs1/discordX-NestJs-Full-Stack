import { Injectable } from '@nestjs/common';
import { AiFeatureType } from '@prisma/client';
import { AiRepository } from './ai.repository';
import {
  AiChatDto,
  AiModerationAnalyzeDto,
  AiSuggestionsDto,
  AiSummarizeDto,
  AiTranslateDto,
} from './dto/ai.dto';

@Injectable()
export class AiService {
  constructor(private readonly aiRepository: AiRepository) {}

  async chat(userId: string, dto: AiChatDto) {
    const reply = `DiscordX Assistant: Based on your question ("${dto.prompt.slice(0, 120)}"), you can manage channels, roles, permissions, and real-time messaging directly from the server workspace.`;
    await this.aiRepository.recordUsage(
      userId,
      AiFeatureType.CHAT,
      'discordx-assistant-v1',
      dto.prompt.length,
      reply.length,
    );
    return {
      reply,
      model: 'discordx-assistant-v1',
      externalProviderConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
    };
  }

  async summarize(userId: string, dto: AiSummarizeDto) {
    const count = dto.messages.length;
    const preview = dto.messages.slice(0, 3).join(' | ');
    const summary =
      count === 0 ? 'No messages to summarize.' : `Summary of ${count} messages: ${preview}`;
    await this.aiRepository.recordUsage(
      userId,
      AiFeatureType.SUMMARIZE,
      'discordx-summarizer-v1',
      preview.length,
      summary.length,
    );
    return { summary, messageCount: count };
  }

  async translate(userId: string, dto: AiTranslateDto) {
    const translatedText = `[${dto.targetLanguage}] ${dto.text}`;
    await this.aiRepository.recordUsage(
      userId,
      AiFeatureType.TRANSLATE,
      'discordx-translator-v1',
      dto.text.length,
      translatedText.length,
    );
    return { translatedText, targetLanguage: dto.targetLanguage };
  }

  async suggestReplies(userId: string, dto: AiSuggestionsDto) {
    const suggestions = [
      'Sounds good! Let me take a look.',
      'Thanks for sharing — I will follow up shortly.',
      'Can you share a bit more context?',
    ];
    await this.aiRepository.recordUsage(
      userId,
      AiFeatureType.SUGGESTIONS,
      'discordx-suggest-v1',
      dto.lastMessage.length,
      90,
    );
    return { suggestions };
  }

  async analyzeModeration(userId: string, dto: AiModerationAnalyzeDto) {
    const lowered = dto.content.toLowerCase();
    const flaggedTerms = ['spam', 'scam', 'phishing', 'abuse'].filter((t) => lowered.includes(t));
    const flagged = flaggedTerms.length > 0;
    const score = flagged ? 0.85 : 0.05;
    await this.aiRepository.recordUsage(
      userId,
      AiFeatureType.MODERATION,
      'discordx-safety-v1',
      dto.content.length,
      40,
    );
    return {
      flagged,
      toxicityScore: score,
      categories: flaggedTerms,
      recommendation: flagged ? 'REVIEW_OR_TIMEOUT' : 'ALLOW',
    };
  }
}
