import { ApiPropertyOptional } from '@nestjs/swagger';
import { PresenceStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, IsUrl, MaxLength, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'alex_dev' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(32)
  username?: string;

  @ApiPropertyOptional({ example: 'Alex Mercer' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(64)
  displayName?: string;

  @ApiPropertyOptional({ example: 'Building DiscordX' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  bio?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/avatar.png' })
  @IsOptional()
  @IsUrl()
  avatarUrl?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/banner.png' })
  @IsOptional()
  @IsUrl()
  bannerUrl?: string;

  @ApiPropertyOptional({ example: 'UTC' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;

  @ApiPropertyOptional({ example: 'Shipping features' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  customStatus?: string;

  @ApiPropertyOptional({ example: 'Playing TypeScript' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  activityText?: string;
}

export class UpdatePresenceStatusDto {
  @ApiPropertyOptional({ enum: PresenceStatus })
  @IsEnum(PresenceStatus)
  status!: PresenceStatus;

  @ApiPropertyOptional({ example: 'In a meeting' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  customStatus?: string;

  @ApiPropertyOptional({ example: 'Coding' })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  activityText?: string;
}
