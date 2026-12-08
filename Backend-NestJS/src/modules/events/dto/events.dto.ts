import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EventAttendeeStatus, EventStatus } from '@prisma/client';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateServerEventDto {
  @ApiProperty({ example: 'Community Town Hall' })
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  channelId?: string;

  @ApiProperty()
  @IsDateString()
  startsAt!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endsAt?: string;
}

export class UpdateServerEventDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(150)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @ApiPropertyOptional({ enum: EventStatus })
  @IsOptional()
  @IsEnum(EventStatus)
  status?: EventStatus;
}

export class AttendEventDto {
  @ApiProperty({ enum: EventAttendeeStatus, default: EventAttendeeStatus.GOING })
  @IsEnum(EventAttendeeStatus)
  status!: EventAttendeeStatus;
}

export class CreatePollDto {
  @ApiProperty({ example: 'Which stack should we use?' })
  @IsString()
  @MinLength(2)
  @MaxLength(300)
  question!: string;

  @ApiProperty({ type: [String], example: ['Next.js + NestJS', 'Remix + Go'] })
  @IsArray()
  @ArrayMinSize(2)
  @IsString({ each: true })
  options!: string[];

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  allowMultiple?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class VotePollDto {
  @ApiProperty()
  @IsUUID()
  optionId!: string;
}
