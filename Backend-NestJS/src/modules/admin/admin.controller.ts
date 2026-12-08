import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { RoleName } from '../../common/enums/role.enum';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { AdminService } from './admin.service';
import { UpdateSystemSettingDto } from './dto/admin.dto';

@ApiTags('Admin')
@ApiBearerAuth('JWT-auth')
@Roles(RoleName.ADMIN, RoleName.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  @ResponseMessage('Admin dashboard retrieved')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('users')
  @ResponseMessage('Admin users list retrieved')
  listUsers() {
    return this.adminService.listUsers();
  }

  @Get('servers')
  @ResponseMessage('Admin servers list retrieved')
  listServers() {
    return this.adminService.listServers();
  }

  @Get('reports')
  @ResponseMessage('Admin reports list retrieved')
  listReports() {
    return this.adminService.listReports();
  }

  @Get('analytics')
  @ResponseMessage('Admin analytics retrieved')
  getAnalytics() {
    return this.adminService.getAnalytics();
  }

  @Get('system-settings')
  @ResponseMessage('System settings retrieved')
  getSystemSettings() {
    return this.adminService.getSystemSettings();
  }

  @Patch('system-settings')
  @ResponseMessage('System setting updated')
  updateSystemSetting(
    @Body() dto: UpdateSystemSettingDto,
    @CurrentUser() admin: AuthenticatedUser,
  ) {
    return this.adminService.updateSystemSetting(dto, admin.id);
  }
}
