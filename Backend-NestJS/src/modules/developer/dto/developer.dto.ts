import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateDeveloperAppDto {
  @ApiProperty({ example: 'DiscordX Helper Bot' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  redirectUris?: string[];
}

export class UpdateDeveloperAppDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}

export class CreateBotDto {
  @ApiProperty({ example: 'HelperBot' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  username!: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

export class CreateSlashCommandDto {
  @ApiProperty({ example: 'ping' })
  @IsString()
  @MinLength(1)
  @MaxLength(32)
  name!: string;

  @ApiProperty({ example: 'Replies with Pong!' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  description!: string;
}

export class CreateWebhookDto {
  @ApiProperty()
  @IsUUID()
  serverId!: string;

  @ApiProperty()
  @IsUUID()
  channelId!: string;

  @ApiProperty({ example: 'GitHub Releases' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  avatarUrl?: string;
}

export class UpdateWebhookDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl()
  avatarUrl?: string;
}
