import { Module } from '@nestjs/common';
import { FlashSaleEventsService } from './flash-sale-events.service';
import { FlashSaleEventsController } from './flash-sale-events.controller';
import { FlashSaleEvent } from './entities/flash-sale-event.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports: [TypeOrmModule.forFeature([FlashSaleEvent]), RedisModule],
  controllers: [FlashSaleEventsController],
  providers: [FlashSaleEventsService],
  exports: [FlashSaleEventsService],
})
export class FlashSaleEventsModule {}
