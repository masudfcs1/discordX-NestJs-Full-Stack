import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsUUID } from 'class-validator';

export class CreateVoiceSessionDto {
  @ApiProperty()
  @IsUUID()
  channelId!: string;
}

export class CreateCallDto {
  @ApiProperty()
  @IsUUID()
  conversationId!: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isVideo?: boolean;
}
