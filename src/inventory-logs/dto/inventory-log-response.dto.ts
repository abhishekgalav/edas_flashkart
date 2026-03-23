import { ApiProperty } from '@nestjs/swagger';
import { InventoryChangeType } from '../entities/inventory-log.entity';

export class InventoryLogResponseDto {
  @ApiProperty({ example: 1 })
  id: number;

  @ApiProperty({ example: 1, description: 'Product ID' })
  productId: number;

  @ApiProperty({
    enum: InventoryChangeType,
    example: InventoryChangeType.RESERVE,
  })
  changeType: InventoryChangeType;

  @ApiProperty({ example: 2 })
  quantity: number;

  @ApiProperty({
    example: '2026-03-21T12:00:00Z',
  })
  created_at: Date;

  @ApiProperty({
    example: '2026-03-21T12:05:00Z',
  })
  updated_at: Date;
}