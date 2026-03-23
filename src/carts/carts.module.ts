import { forwardRef, Module } from '@nestjs/common';
import { CartsService } from './carts.service';
import { CartsController } from './carts.controller';
import { Cart } from './entities/cart.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsModule } from 'src/products/products.module';
import { CartItemsModule } from 'src/cart-items/cart-items.module';
import { RedisModule } from 'src/redis/redis.module';
import { InventoryLogsModule } from 'src/inventory-logs/inventory-logs.module';
import { OrdersModule } from 'src/orders/orders.module';
import { BullModule } from '@nestjs/bull';
import { CartExpiryProcessor } from './cart-expiry.processor';

@Module({
  imports: [ 
    BullModule.registerQueue({
      name: 'cart-expiry',
    }),
    forwardRef(() => CartItemsModule),
    TypeOrmModule.forFeature([Cart]),
    ProductsModule,
    RedisModule,
    InventoryLogsModule,
    forwardRef(() => OrdersModule)
  ],
  controllers: [CartsController],
  providers: [CartsService, CartExpiryProcessor],
  exports: [CartsService],
})
export class CartsModule {}
