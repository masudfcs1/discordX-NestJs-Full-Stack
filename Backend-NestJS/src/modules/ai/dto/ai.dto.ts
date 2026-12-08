import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class AiChatDto {
  @ApiProperty({ example: 'How do I set up role permissions in DiscordX?' })
  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  prompt!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  context?: string;
}

export class AiSummarizeDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  messages!: string[];
}

export class AiTranslateDto {
  @ApiProperty({ example: 'Hello, welcome to the server!' })
  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  text!: string;

  @ApiProperty({ example: 'Spanish' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  targetLanguage!: string;
}

export class AiSuggestionsDto {
  @ApiProperty({ example: 'Anyone free to review the PR today?' })
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  lastMessage!: string;
}

export class AiModerationAnalyzeDto {
  @ApiProperty({ example: 'Check this message for policy compliance' })
  @IsString()
  @MinLength(1)
  @MaxLength(4000)
  content!: string;
}
