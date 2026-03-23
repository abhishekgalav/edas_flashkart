import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, Min } from 'class-validator';
import { InventoryChangeType } from '../entities/inventory-log.entity';

export class CreateInventoryLogDto {
  @ApiProperty({
    example: 1,
    description: 'Product ID for which inventory is changing',
  })
  @IsInt()
  @Min(1)
  productId: number;

  @ApiProperty({
    enum: InventoryChangeType,
    example: InventoryChangeType.RESERVE,
    description: 'Type of inventory change',
  })
  @IsEnum(InventoryChangeType)
  changeType: InventoryChangeType;

  @ApiProperty({
    example: 2,
    description: 'Quantity of stock changed',
  })
  @IsInt()
  @Min(1)
  quantity: number;
}