import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateConversationDto {
  @ApiProperty({
    type: [String],
    description: 'Participant user IDs (excluding or including self)',
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('4', { each: true })
  participantIds!: string[];

  @ApiPropertyOptional({ example: 'Weekend Squad' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;
}

export class SendDirectMessageDto {
  @ApiProperty({ example: 'Hey, how is it going?' })
  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  content!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  replyToId?: string;
}

export class UpdateConversationMembersDto {
  @ApiProperty({ enum: ['ADD', 'REMOVE'] })
  @IsIn(['ADD', 'REMOVE'])
  action!: 'ADD' | 'REMOVE';

  @ApiProperty()
  @IsUUID()
  userId!: string;
}

export class DmCursorQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  cursor?: string;

  @ApiPropertyOptional({ default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
