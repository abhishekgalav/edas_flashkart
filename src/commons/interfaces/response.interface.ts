import { ApiProperty } from '@nestjs/swagger';

export class ServiceResponse<T> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: { id: 1, mobile: '9876543210' }, nullable: true })
  data: T;

  @ApiProperty({ example: 'Request was successful' })
  message: string;

  @ApiProperty({ example: '2025-09-06T12:00:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: 400, required: false })
  statusCode?: number;
}
