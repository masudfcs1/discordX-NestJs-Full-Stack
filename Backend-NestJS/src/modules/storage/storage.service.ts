import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { createHmac, randomUUID } from 'crypto';
import { CompleteUploadDto, RequestUploadUrlDto } from './dto/storage.dto';
import { StorageRepository } from './storage.repository';

@Injectable()
export class StorageService {
  constructor(private readonly storageRepository: StorageRepository) {}

  requestUploadUrl(userId: string, dto: RequestUploadUrlDto) {
    const ext = dto.filename.includes('.') ? dto.filename.split('.').pop() : 'bin';
    const storageKey = `uploads/${userId}/${randomUUID()}.${ext}`;
    const s3Endpoint = process.env.S3_PUBLIC_URL || 'http://localhost:5000/api/v1/files';
    const expiresIn = 900;
    const signature = createHmac('sha256', process.env.JWT_ACCESS_SECRET || 'local-dev-secret')
      .update(`${storageKey}:${expiresIn}`)
      .digest('hex');

    return {
      storageKey,
      uploadUrl: `${s3Endpoint}/upload?key=${encodeURIComponent(storageKey)}&sig=${signature}`,
      publicUrl: `${s3Endpoint}/${encodeURIComponent(storageKey)}`,
      s3Configured: Boolean(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID),
      expiresIn,
    };
  }

  async completeUpload(userId: string, dto: CompleteUploadDto) {
    const baseUrl = process.env.S3_PUBLIC_URL || 'http://localhost:5000/api/v1/files';
    const url = `${baseUrl}/${encodeURIComponent(dto.storageKey)}`;
    return this.storageRepository.createFileAndAttachment(userId, dto, url);
  }

  async getAttachment(attachmentId: string) {
    const attachment = await this.storageRepository.findAttachmentById(attachmentId);
    if (!attachment) {
      throw new NotFoundException('Attachment not found');
    }
    return attachment;
  }

  async deleteAttachment(attachmentId: string, userId: string) {
    const attachment = await this.getAttachment(attachmentId);
    if (attachment.message && attachment.message.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own attachments');
    }
    await this.storageRepository.deleteAttachment(attachmentId);
    return { deleted: true, attachmentId };
  }
}
