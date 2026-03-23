import { forwardRef, Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { Product } from 'src/products/entities/product.entity';
import { ProductsModule } from 'src/products/products.module';
import { Cart } from 'src/carts/entities/cart.entity';
import { CartsModule } from 'src/carts/carts.module';
import { RedisModule } from 'src/redis/redis.module';
import { CartItemsModule } from 'src/cart-items/cart-items.module';
import { In } from 'typeorm';
import { InventoryLogsModule } from 'src/inventory-logs/inventory-logs.module';
import { BullModule } from '@nestjs/bull';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'cart-expiry',
    }),
    TypeOrmModule.forFeature([Order]),
    ProductsModule,
    forwardRef(() => CartsModule),
    CartItemsModule,
    InventoryLogsModule,
    RedisModule
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
