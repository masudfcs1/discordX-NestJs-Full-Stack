import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsString, MaxLength } from 'class-validator';

export class UpdateSystemSettingDto {
  @ApiProperty({ example: 'registration_enabled' })
  @IsString()
  @MaxLength(100)
  key!: string;

  @ApiProperty({ example: { enabled: true } })
  @IsObject()
  value!: Record<string, unknown>;
}
