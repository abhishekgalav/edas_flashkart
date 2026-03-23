import { Processor, Process } from '@nestjs/bull';
import type { Job } from 'bull';
import { RedisService } from 'src/redis/redis.service';
import { InventoryLogsService } from 'src/inventory-logs/inventory-logs.service';
import { InventoryChangeType } from 'src/inventory-logs/entities/inventory-log.entity';

@Processor('cart-expiry')
export class CartExpiryProcessor {
  constructor(
    private redis: RedisService,
    private inventoryLogsService: InventoryLogsService,
  ) {}

  // @Process('release-stock')
  // async handleRelease(job: Job) {
  //   const { userId, productId } = job.data;
  //   const client = this.redis.getClient();
  //   const reserveKey = `cart:reserve:${userId}:${productId}`;
  //   const qty = await client.get(reserveKey);

  //   if (qty) {
  //     const quantity = parseInt(qty);
  //     await client.incrby(`stock:${productId}`, quantity);
  //     await client.del(reserveKey);

  //     await this.inventoryLogsService.create({
  //       productId,
  //       quantity,
  //       changeType: InventoryChangeType.RELEASE,
  //     });

  //     console.log(`Released stock for product ${productId}`);
  //   }
  // }
  

  @Process('release-stock')
async handleRelease(job: Job) {
  const { userId, productId } = job.data;

  const client = this.redis.getClient();

  const stockKey = `stock:${productId}`;
  const reserveKey = `cart:reserve:${userId}:${productId}`;

  const lua = `
    local reserved = redis.call("GET", KEYS[2])
    if not reserved then return 0 end

    redis.call("INCRBY", KEYS[1], tonumber(reserved))
    redis.call("DEL", KEYS[2])
    return reserved
  `;

  const result = await client.eval(
    lua,
    2,
    stockKey,
    reserveKey
  );

  if (result && Number(result) > 0) {
    const quantity = Number(result);

    await this.inventoryLogsService.create({
      productId,
      quantity,
      changeType: InventoryChangeType.RELEASE,
    });

    console.log(`Released stock for product ${productId}`);
  }
}
}