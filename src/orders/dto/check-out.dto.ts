import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CheckoutDto {
  @ApiProperty({ example: 'unique-order-key-123' })
  @IsString()
  idempotencyKey: string;
}