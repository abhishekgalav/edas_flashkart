import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class CreateCartItemDto {
  @ApiProperty({ example: 1, description: 'ID of the cart this item belongs to' })
  @IsInt()
  @Min(1)
  cartId: number;

  @ApiProperty({ example: 1, description: 'ID of the product to add to the cart' })
  @IsInt()
  @Min(1)
  productId: number;

  @ApiProperty({ example: 2, description: 'Quantity of the product' })
  @IsInt()
  @Min(1)
  quantity: number;
}