import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsNotEmpty, IsOptional } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'iPhone 15' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 80000 })
  @IsNumber()
  price: number;

  @ApiProperty({ example: 90000 })
  @IsNumber()
  original_price: number;

  @ApiProperty({ example: 100 })
  @IsNumber()
  totalStock: number;

  @ApiProperty({ example: 1, description: 'Flash Sale Event ID' })
  @IsNumber()
  // @IsOptional()
  flashSaleEventId: number;
}