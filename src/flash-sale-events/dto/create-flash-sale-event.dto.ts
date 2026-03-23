import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNotEmpty } from 'class-validator';

export class CreateFlashSaleEventDto {
  @ApiProperty({
    example: '2026-03-25T10:00:00Z',
    description: 'Flash sale start time (ISO format)',
  })
  @IsDateString()
  @IsNotEmpty()
  startTime: string;

  @ApiProperty({
    example: '2026-03-25T12:00:00Z',
    description: 'Flash sale end time (ISO format)',
  })
  @IsDateString()
  @IsNotEmpty()
  endTime: string;
}