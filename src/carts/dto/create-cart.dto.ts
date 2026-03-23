import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class CreateCartDto {}


export class ReserveCartDto {
  @ApiProperty({ example: 1, description: 'ID of the product to reserve' })
  @IsInt()
  @Min(1)
  productId: number;

  @ApiProperty({ example: 2, description: 'Quantity of product to reserve' })
  @IsInt()
  @Min(1)
  quantity: number;
}

export class CartItemResponseDto {
  @ApiProperty({ example: 1, description: 'ID of the product' })
  productId: number;

  @ApiProperty({ example: 2, description: 'Quantity of product in cart' })
  quantity: number;
}

export class CartResponseDto {
  @ApiProperty({ example: 1, description: 'Cart ID' })
  id: number;

  @ApiProperty({ type: () => [CartItemResponseDto] })
  items: CartItemResponseDto[];

  @ApiProperty({ example: '2026-03-21T12:30:00Z', description: 'Cart expiry timestamp' })
  expiresAt: Date;

  @ApiProperty({ example: '2026-03-21T11:30:00Z', description: 'Cart creation timestamp' })
  created_at: Date;

  @ApiProperty({ example: '2026-03-21T11:45:00Z', description: 'Cart last updated timestamp' })
  updated_at: Date;
}