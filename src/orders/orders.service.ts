import { Injectable, BadRequestException, Inject, forwardRef } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';

import { Order, OrderStatus } from './entities/order.entity';
import { Product } from 'src/products/entities/product.entity';
import { InventoryLog, InventoryChangeType } from 'src/inventory-logs/entities/inventory-log.entity';
import { RedisService } from 'src/redis/redis.service';
import { CartsService } from 'src/carts/carts.service';
import { CartItemsService } from 'src/cart-items/cart-items.service';
import { InventoryLogsService } from 'src/inventory-logs/inventory-logs.service';
import { Cart } from 'src/carts/entities/cart.entity';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepo: Repository<Order>,
    @Inject(forwardRef(() => CartsService)) private cartsServices: CartsService,
    private cartItemsService: CartItemsService,
    private dataSource: DataSource,
    private inventoryLogsService: InventoryLogsService,
    private redis: RedisService,
    @InjectQueue('cart-expiry') private cartExpiryQueue: Queue,
  ) { }

  async checkout(userId: number, idempotencyKey: string) {
    const client = this.redis.getClient();
    // 1. Idempotency
    const existingOrder = await this.orderRepo.findOne({
      where: { idempotencyKey },
    });
    if (existingOrder) return existingOrder;

    // 2. Get REAL cart entity (IMPORTANT)
    const cart = await this.cartsServices.getCartEntityByUser(userId);
    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }
    // 3. Expiry check + release stock
    if (cart.expiresAt < new Date()) {
      await this.releaseCartStock(userId, cart); // 🔥 important
      throw new BadRequestException('Cart expired');
    }
    
    const reservedKeysToDelete: string[] = [];

    // 4. Transaction
    const order = await this.dataSource.transaction(async (manager) => {
      let totalAmount = 0;

      for (const item of cart.items) {
        const productId = item.product.id;

        const reserveKey = `cart:reserve:${userId}:${productId}`;
        const reservedQty = await client.get(reserveKey);

        // 5. Validate reservation
        if (!reservedQty || parseInt(reservedQty) < item.quantity) {
          throw new BadRequestException(
            `Reservation expired for product ${productId}`,
          );
        }

        // 6. Lock product row (IMPORTANT for concurrency)
        const product = await manager.findOne(Product, {
          where: { id: productId },
          lock: { mode: 'pessimistic_write' }, // 🔥 prevents race condition
        });

        if (!product) {
          throw new BadRequestException('Product not found');
        }

        // 7. Final stock check
        if (product.totalStock < item.quantity) {
          throw new BadRequestException(
            `Insufficient stock for ${product.name}`,
          );
        }

        // 8. Deduct stock
        product.totalStock -= item.quantity;
        await manager.save(product);

        totalAmount += Number(product.price) * item.quantity;

        // 9. Inventory log (CORRECT)
        await manager.save(InventoryLog, {
          product: { id: productId } as any,
          quantity: item.quantity,
          changeType: InventoryChangeType.PURCHASE,
        });

        reservedKeysToDelete.push(reserveKey);
      }

      // 10. Create order
      const order = manager.create(Order, {
        user: { id: userId } as any,
        totalAmount,
        status: OrderStatus.SUCCESS,
        idempotencyKey,
      });

      await manager.save(order);

      // 11. Clear cart items (CORRECT WAY)
     await manager.delete('cart_item', { cart: { id: cart.id } }); 
     await manager.delete('cart', { id: cart.id }); 

      return order;
    });

    // 12. AFTER SUCCESS → delete Redis keys
    for (const key of reservedKeysToDelete) {
      await client.del(key);
    }

    for (const item of cart.items) {
      const jobId = `reserve:${userId}:${item.product.id}`;
      const job = await this.cartExpiryQueue.getJob(jobId);
      if (job) await job.remove(); 
    }

    return order;
  }

  async releaseCartStock(userId: number, cart: Cart) {
    const client = this.redis.getClient();

    for (const item of cart.items) {
      const productId = item.product.id;
      const reserveKey = `cart:reserve:${userId}:${productId}`;

      const reservedQty = await client.get(reserveKey);

      if (reservedQty) {
        await client.incrby(`stock:${productId}`, parseInt(reservedQty));
        await client.del(reserveKey);

        await this.inventoryLogsService.create({
          productId,
          quantity: parseInt(reservedQty),
          changeType: InventoryChangeType.RELEASE,
        });
      }
    }
  }
}