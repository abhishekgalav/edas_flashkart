import { PartialType } from '@nestjs/swagger';
import { CreateFlashSaleEventDto } from './create-flash-sale-event.dto';

export class UpdateFlashSaleEventDto extends PartialType(CreateFlashSaleEventDto) {}
