import { Module } from '@nestjs/common';
import { ServersModule } from '../servers/servers.module';
import { DeveloperController } from './developer.controller';
import { DeveloperRepository } from './developer.repository';
import { DeveloperService } from './developer.service';

@Module({
  imports: [ServersModule],
  controllers: [DeveloperController],
  providers: [DeveloperRepository, DeveloperService],
  exports: [DeveloperService],
})
export class DeveloperModule {}
