import { Module } from '@nestjs/common';
import { ChannelsModule } from '../channels/channels.module';
import { ServersModule } from '../servers/servers.module';
import { EventsController } from './events.controller';
import { EventsRepository } from './events.repository';
import { EventsService } from './events.service';

@Module({
  imports: [ServersModule, ChannelsModule],
  controllers: [EventsController],
  providers: [EventsRepository, EventsService],
  exports: [EventsService],
})
export class EventsModule {}
