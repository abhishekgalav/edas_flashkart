import { forwardRef, Module } from '@nestjs/common';
import { CartItemsService } from './cart-items.service';
import { CartItemsController } from './cart-items.controller';
import { CartItem } from './entities/cart-item.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CartsModule } from 'src/carts/carts.module';
import { ProductsModule } from 'src/products/products.module';
import { RedisModule } from 'src/redis/redis.module';

@Module({
  imports: [ 
    forwardRef(() => CartsModule),
    ProductsModule,
    TypeOrmModule.forFeature([CartItem]),
    RedisModule
   ],
  controllers: [CartItemsController],
  providers: [CartItemsService],
  exports: [CartItemsService],
})
export class CartItemsModule {}
