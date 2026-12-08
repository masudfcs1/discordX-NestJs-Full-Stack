import { Injectable } from '@nestjs/common';
import { AiFeatureType } from '@prisma/client';
import { PrismaService } from '../../database/prisma/prisma.service';

@Injectable()
export class AiRepository {
  constructor(private readonly prisma: PrismaService) {}

  async recordUsage(
    userId: string,
    feature: AiFeatureType,
    model: string,
    promptTokens: number,
    completionTokens: number,
  ) {
    return this.prisma.aiUsageRecord.create({
      data: { userId, feature, model, promptTokens, completionTokens },
    });
  }
}
