import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';

import { InventoryLog, InventoryChangeType } from './entities/inventory-log.entity';
import { CreateInventoryLogDto } from './dto/create-inventory-log.dto';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class InventoryLogsService {
  constructor(
    @InjectRepository(InventoryLog)
    private readonly inventoryLogRepo: Repository<InventoryLog>,
  ) {}

  async create(dto: CreateInventoryLogDto): Promise<InventoryLog> {
    const log = this.inventoryLogRepo.create({
      product: { id: dto.productId } as Product,
      changeType: dto.changeType,
      quantity: dto.quantity,
    });

    return await this.inventoryLogRepo.save(log);
  }

  async logReserve(productId: number, quantity: number) {
    return this.create({
      productId,
      quantity,
      changeType: InventoryChangeType.RESERVE,
    });
  }

  async logPurchase(productId: number, quantity: number) {
    return this.create({
      productId,
      quantity,
      changeType: InventoryChangeType.PURCHASE,
    });
  }

  async logRelease(productId: number, quantity: number) {
    return this.create({
      productId,
      quantity,
      changeType: InventoryChangeType.RELEASE,
    });
  }

  async findAll(): Promise<InventoryLog[]> {
    return await this.inventoryLogRepo.find({
      relations: ['product'],
      order: { created_at: 'DESC' },
    });
  }

  async findByProduct(productId: number): Promise<InventoryLog[]> {
    return await this.inventoryLogRepo.find({
      where: { product: { id: productId } },
      order: { created_at: 'DESC' },
    });
  }

  async findByType(type: InventoryChangeType): Promise<InventoryLog[]> {
    return await this.inventoryLogRepo.find({
      where: { changeType: type },
      order: { created_at: 'DESC' },
    });
  }

  async findByDateRange(start: Date, end: Date): Promise<InventoryLog[]> {
    return await this.inventoryLogRepo.find({
      where: {
        created_at: Between(start, end),
      },
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: number): Promise<InventoryLog> {
    const log = await this.inventoryLogRepo.findOne({
      where: { id },
      relations: ['product'],
    });

    if (!log) {
      throw new NotFoundException('Inventory log not found');
    }

    return log;
  }

  
  async remove(id: number): Promise<{ message: string }> {
    const log = await this.findOne(id);
    await this.inventoryLogRepo.remove(log);

    return { message: 'Inventory log deleted' };
  }
}