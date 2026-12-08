import { Module } from '@nestjs/common';
import { ChannelsModule } from '../channels/channels.module';
import { ServersModule } from '../servers/servers.module';
import { ThreadsController } from './threads.controller';
import { ThreadsRepository } from './threads.repository';
import { ThreadsService } from './threads.service';

@Module({
  imports: [ChannelsModule, ServersModule],
  controllers: [ThreadsController],
  providers: [ThreadsRepository, ThreadsService],
  exports: [ThreadsService],
})
export class ThreadsModule {}
