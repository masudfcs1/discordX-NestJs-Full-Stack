import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { ChannelsModule } from '../modules/channels/channels.module';
import { ConversationsModule } from '../modules/conversations/conversations.module';
import { MessagesModule } from '../modules/messages/messages.module';
import { ProfilesModule } from '../modules/profiles/profiles.module';
import { MessagingGateway } from './messaging/messaging.gateway';
import { NotificationsGateway } from './notifications/notifications.gateway';
import { PresenceGateway } from './presence/presence.gateway';
import { VoiceGateway } from './voice/voice.gateway';

@Module({
  imports: [
    JwtModule.register({}),
    ChannelsModule,
    ConversationsModule,
    MessagesModule,
    ProfilesModule,
  ],
  providers: [MessagingGateway, PresenceGateway, NotificationsGateway, VoiceGateway],
  exports: [MessagingGateway, PresenceGateway, NotificationsGateway, VoiceGateway],
})
export class GatewaysModule {}
