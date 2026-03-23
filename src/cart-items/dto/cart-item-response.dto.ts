import { ApiProperty } from '@nestjs/swagger';

export class CartItemResponseDto {
  @ApiProperty({ example: 1, description: 'Cart item ID' })
  id: number;

  @ApiProperty({ example: 1, description: 'Product ID of the item' })
  productId: number;

  @ApiProperty({ example: 2, description: 'Quantity of the product in cart' })
  quantity: number;

  @ApiProperty({ example: '2026-03-21T11:30:00Z', description: 'Item creation timestamp' })
  created_at: Date;

  @ApiProperty({ example: '2026-03-21T11:45:00Z', description: 'Item last updated timestamp' })
  updated_at: Date;
}