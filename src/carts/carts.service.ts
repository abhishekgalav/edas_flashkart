import { BadRequestException, forwardRef, Inject, Injectable } from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { RedisService } from 'src/redis/redis.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart } from './entities/cart.entity';
import { CartItemsService } from 'src/cart-items/cart-items.service';
import { ProductsService } from 'src/products/products.service';
import { Repository } from 'typeorm';
import { InventoryLogsService } from 'src/inventory-logs/inventory-logs.service';
import { InventoryChangeType } from 'src/inventory-logs/entities/inventory-log.entity';
import { OrdersService } from 'src/orders/orders.service';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull';

@Injectable()
export class CartsService {
  constructor(
    @InjectRepository(Cart)
    private cartRepo: Repository<Cart>,
    @Inject(forwardRef(() => CartItemsService)) private cartItemsService: CartItemsService,
    private productService: ProductsService,
    private redis: RedisService,
    private inventoryLogsService: InventoryLogsService,
    @Inject(forwardRef(() => OrdersService)) private orderService: OrdersService,
    @InjectQueue('cart-expiry') private cartExpiryQueue: Queue,
  ) { }

  async reserve(userId: number, productId: number, quantity: number) {
    const stockKey = `stock:${productId}`;
    const reserveKey = `cart:reserve:${userId}:${productId}`;
    const ttl = parseInt(process.env.CART_TTL ?? '300', 10);

    const client = this.redis.getClient();

    // 1️ Ensure stock exists in Redis
    let stock = await client.get(stockKey);
    if (!stock) {
      const product = await this.productService.findOne(productId);
      await client.set(stockKey, product.totalStock.toString(), 'EX', 3600);
    }

    // 2️ Prevent duplicate reservation
    const existing = await client.get(reserveKey);
    if (existing) throw new BadRequestException('Product already reserved');

    // 3️ Atomic Lua reserve
    const lua = `
      local stock = tonumber(redis.call("GET", KEYS[1]))
      if stock == nil then return -1 end
      if stock >= tonumber(ARGV[1]) then
        redis.call("DECRBY", KEYS[1], ARGV[1])
        redis.call("SET", KEYS[2], ARGV[1], "EX", ARGV[2])
        return 1
      else
        return 0
      end
    `;
    const result = await client.eval(lua, 2, stockKey, reserveKey, quantity, ttl);

    if (result === -1) throw new BadRequestException('Stock not initialized');
    if (result === 0) throw new BadRequestException('Insufficient stock');

    // 4️ Find or create cart
    let cart = await this.cartRepo.findOne({ where: { user: { id: userId } }, relations: ['items'] });
    if (!cart) {
      cart = this.cartRepo.create({
        user: { id: userId } as any,
        expiresAt: new Date(Date.now() + ttl * 1000),
      });
    } else {
      cart.expiresAt = new Date(Date.now() + ttl * 1000);
    }
    cart = await this.cartRepo.save(cart);

    // 5️ Add item
    await this.cartItemsService.addItem({ cartId: cart.id, productId, quantity });

    // 6️ Log inventory
    await this.inventoryLogsService.create({
      productId,
      quantity,
      changeType: InventoryChangeType.RESERVE,
    });

    // 7️ Schedule cart expiry release via Bull
    await this.cartExpiryQueue.add(
      'release-stock',
      { userId, productId },
      { delay: ttl * 1000, jobId: `reserve:${userId}:${productId}`, removeOnComplete: true }
    );

    return { message: 'Product reserved successfully', expiresIn: ttl };
  }

  async removeFromCart(userId: number, productId: number) {

    const stockKey = `stock:${productId}`;
    const reserveKey = `cart:reserve:${userId}:${productId}`;
    const client = this.redis.getClient();

    //  Check if the reservation exists
    const existing = await client.get(reserveKey);
    if (!existing) {
      return { message: 'No reservation found for this product' };
    }
    const quantity = parseInt(existing, 10);
    //  Atomically release stock in Redis
    const lua = `
    local stock = tonumber(redis.call("GET", KEYS[1]))
    if stock == nil then return -1 end
    redis.call("INCRBY", KEYS[1], tonumber(ARGV[1]))
    redis.call("DEL", KEYS[2])
    return 1
  `;
    const result = await client.eval(lua, 2, stockKey, reserveKey, quantity);
    if (result === -1) throw new BadRequestException('Stock not initialized');
    // Remove item from cart in database
    const cart = await this.cartRepo.findOne({
      where: { user: { id: userId } },
      relations: ['items', 'items.product']
    });
    if (cart?.items?.length) {
      // Use productId instead of product object
      const item = cart.items.find((i) => i.product.id === productId);
      if (item) {
        await this.cartItemsService.removeItem(item.id);
      }
    }

    //  Log the release in inventory
    await this.inventoryLogsService.create({
      productId,
      quantity,
      changeType: InventoryChangeType.RELEASE,
    });

    //  Remove any scheduled cart expiry job in Bull
    await this.cartExpiryQueue.removeJobs(`reserve:${userId}:${productId}`);

    return { message: 'Item removed from cart', releasedQuantity: quantity };
  }

  async getCartByUser(userId: number) {
    const cart = await this.cartRepo.findOne({
      where: { user: { id: userId } },
      relations: ['items', 'items.product'], // ✅ FIX
    });

    if (!cart) {
      return null;
    }

    const items = cart.items.map((item) => ({
      productId: item.product.id,
      quantity: item.quantity,
      name: item.product.name,
      price: item.product.price,
      original_price: item.product.original_price,
      image: item.product.image,
      totalStock: item.product.totalStock,
    }));

    return {
      id: cart.id,
      expiresAt: cart.expiresAt,
      created_at: cart.created_at,
      updated_at: cart.updated_at,
      items,
    };
  }

  async findOne(id: number) {
    return await this.cartRepo.findOne({ where: { id }, relations: ['items', 'items.product'] });
  }

  async getCartEntityByUser(userId: number): Promise<Cart | null> {
    return await this.cartRepo.findOne({
      where: { user: { id: userId } },
      relations: ['items', 'items.product', 'user'],
    });
  }

  async refreshReservation(userId: number, productId: number, cart: Cart, quantity: number) {
    const client = this.redis.getClient();
    const ttl = parseInt(process.env.CART_TTL ?? '300', 10);

    // Update Redis reservation value & TTL
    await client.set(`cart:reserve:${userId}:${productId}`, quantity.toString(), 'EX', ttl);

    // Refresh cart expiry in DB
    cart.expiresAt = new Date(Date.now() + ttl * 1000);
    await this.cartRepo.save(cart);

    // Remove old Bull job if exists
    const jobId = `reserve:${userId}:${productId}`;
    const existingJob = await this.cartExpiryQueue.getJob(jobId);
    if (existingJob) await existingJob.remove();

    // Add new Bull job
    await this.cartExpiryQueue.add(
      'release-stock',
      { userId, productId },
      { delay: ttl * 1000, jobId, removeOnComplete: true },
    );

    console.log(`Reservation refreshed: user=${userId}, product=${productId}, qty=${quantity}`);
  }
}

