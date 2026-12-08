import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma/prisma.service';
import { CompleteUploadDto } from './dto/storage.dto';

@Injectable()
export class StorageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createFileAndAttachment(userId: string, dto: CompleteUploadDto, url: string) {
    return this.prisma.$transaction(async (tx) => {
      const fileRecord = await tx.fileRecord.create({
        data: {
          uploadedById: userId,
          originalName: dto.filename,
          storageKey: dto.storageKey,
          mimeType: dto.mimeType,
          sizeBytes: dto.sizeBytes,
          isPublic: true,
        },
      });

      const attachment = await tx.messageAttachment.create({
        data: {
          messageId: dto.messageId,
          fileRecordId: fileRecord.id,
          url,
          filename: dto.filename,
          mimeType: dto.mimeType,
          sizeBytes: dto.sizeBytes,
        },
      });

      return { fileRecord, attachment };
    });
  }

  async findAttachmentById(attachmentId: string) {
    return this.prisma.messageAttachment.findUnique({
      where: { id: attachmentId },
      include: {
        message: { select: { id: true, authorId: true, channelId: true } },
      },
    });
  }

  async deleteAttachment(attachmentId: string) {
    return this.prisma.messageAttachment.delete({ where: { id: attachmentId } });
  }
}
