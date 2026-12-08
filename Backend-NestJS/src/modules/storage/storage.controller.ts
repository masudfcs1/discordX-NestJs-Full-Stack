import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ResponseMessage } from '../../common/decorators/response-message.decorator';
import { AuthenticatedUser } from '../../common/interfaces/authenticated-user.interface';
import { CompleteUploadDto, RequestUploadUrlDto } from './dto/storage.dto';
import { StorageService } from './storage.service';

@ApiTags('Storage & Attachments')
@ApiBearerAuth('JWT-auth')
@Controller()
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('storage/upload-url')
  @ResponseMessage('Upload URL generated')
  @ApiOperation({ summary: 'Generate S3-compatible presigned upload URL' })
  requestUploadUrl(@CurrentUser() user: AuthenticatedUser, @Body() dto: RequestUploadUrlDto) {
    return this.storageService.requestUploadUrl(user.id, dto);
  }

  @Post('storage/complete-upload')
  @ResponseMessage('Upload completed and attachment recorded')
  async completeUpload(@CurrentUser() user: AuthenticatedUser, @Body() dto: CompleteUploadDto) {
    return this.storageService.completeUpload(user.id, dto);
  }

  @Get('attachments/:attachmentId')
  @ResponseMessage('Attachment retrieved')
  async getAttachment(@Param('attachmentId', ParseUUIDPipe) attachmentId: string) {
    return this.storageService.getAttachment(attachmentId);
  }

  @Delete('attachments/:attachmentId')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Attachment deleted')
  async deleteAttachment(
    @Param('attachmentId', ParseUUIDPipe) attachmentId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.storageService.deleteAttachment(attachmentId, user.id);
  }
}
