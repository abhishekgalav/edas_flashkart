import { ApiProperty, PartialType } from '@nestjs/swagger';
import { CreateCartItemDto } from './create-cart-item.dto';
import { IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateCartItemDto extends PartialType(CreateCartItemDto) {
  @ApiProperty({ example: 3, description: 'Updated quantity of the product', required: false })
  @IsInt()
  @IsOptional()
  @IsNumber()
  @Min(1)
  quantity?: number;
}