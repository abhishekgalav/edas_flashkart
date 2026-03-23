import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { RedisModule } from 'src/redis/redis.module';
import { Type } from 'class-transformer';
import { Product } from './entities/product.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FlashSaleEventsModule } from 'src/flash-sale-events/flash-sale-events.module';

@Module({
  imports: [
    RedisModule,
    FlashSaleEventsModule,
    TypeOrmModule.forFeature([Product])

  ],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
