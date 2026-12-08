import { Module } from '@nestjs/common';
import { ChannelsModule } from '../channels/channels.module';
import { ConversationsModule } from '../conversations/conversations.module';
import { VoiceController } from './voice.controller';
import { VoiceRepository } from './voice.repository';
import { VoiceService } from './voice.service';

@Module({
  imports: [ChannelsModule, ConversationsModule],
  controllers: [VoiceController],
  providers: [VoiceRepository, VoiceService],
  exports: [VoiceService],
})
export class VoiceModule {}
