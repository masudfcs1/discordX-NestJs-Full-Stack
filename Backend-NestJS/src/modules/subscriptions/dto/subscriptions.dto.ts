import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreateSubscriptionDto {
  @ApiProperty({ enum: ['NITRO_BASIC', 'NITRO', 'SERVER_BOOST'] })
  @IsIn(['NITRO_BASIC', 'NITRO', 'SERVER_BOOST'])
  plan!: string;
}

export class CheckoutPaymentDto {
  @ApiProperty({ example: 'NITRO' })
  @IsString()
  plan!: string;

  @ApiProperty({ example: 999 })
  @IsInt()
  @Min(100)
  amountCents!: number;

  @ApiPropertyOptional({ default: 'USD' })
  @IsOptional()
  @IsString()
  currency?: string;
}
