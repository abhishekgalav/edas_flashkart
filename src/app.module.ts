import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { FlashSaleEventsModule } from './flash-sale-events/flash-sale-events.module';
import { CartsModule } from './carts/carts.module';
import { CartItemsModule } from './cart-items/cart-items.module';
import { OrdersModule } from './orders/orders.module';
import { InventoryLogsModule } from './inventory-logs/inventory-logs.module';
import { AuthModule } from './auth/auth.module';
import { RedisModule } from './redis/redis.module';
import { BullModule } from '@nestjs/bull';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST || 'localhost',
      port: +(process.env.POSTGRES_PORT ?? 5432),
      username: process.env.POSTGRES_USER || 'hakeem_user',
      password: process.env.POSTGRES_PASSWORD || 'hakeem@123',
      database: process.env.POSTGRES_DB || 'hakeem_db',
      autoLoadEntities: true,
      entities: ['dist/**/*.entity{.ts,.js}'],
      synchronize: true,
    }),
    BullModule.forRoot({
      redis: {
        host: '127.0.0.1',
        port: 6379,
      },
    }),
  UsersModule,
  ProductsModule,
  FlashSaleEventsModule,
  CartsModule,
  CartItemsModule,
  OrdersModule,
  InventoryLogsModule,
  AuthModule,
  RedisModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
