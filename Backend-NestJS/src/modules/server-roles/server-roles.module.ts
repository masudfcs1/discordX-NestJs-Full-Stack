import { Module } from '@nestjs/common';
import { ServersModule } from '../servers/servers.module';
import { ServerRolesController } from './server-roles.controller';
import { ServerRolesRepository } from './server-roles.repository';
import { ServerRolesService } from './server-roles.service';

@Module({
  imports: [ServersModule],
  controllers: [ServerRolesController],
  providers: [ServerRolesRepository, ServerRolesService],
  exports: [ServerRolesService],
})
export class ServerRolesModule {}
