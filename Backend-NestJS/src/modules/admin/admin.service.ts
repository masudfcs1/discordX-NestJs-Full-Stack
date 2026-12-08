import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { AdminRepository } from './admin.repository';
import { UpdateSystemSettingDto } from './dto/admin.dto';

@Injectable()
export class AdminService {
  constructor(private readonly adminRepository: AdminRepository) {}

  getDashboard() {
    return this.adminRepository.getDashboardStats();
  }

  listUsers() {
    return this.adminRepository.listUsers();
  }

  listServers() {
    return this.adminRepository.listServers();
  }

  listReports() {
    return this.adminRepository.listReports();
  }

  getAnalytics() {
    return this.adminRepository.getAnalytics();
  }

  getSystemSettings() {
    return this.adminRepository.getSystemSettings();
  }

  updateSystemSetting(dto: UpdateSystemSettingDto, adminId: string) {
    return this.adminRepository.upsertSystemSetting(
      dto.key,
      dto.value as Prisma.InputJsonValue,
      adminId,
    );
  }
}
