import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { Repository } from 'typeorm';
import { FlashSaleEventsService } from 'src/flash-sale-events/flash-sale-events.service';
import { RedisService } from 'src/redis/redis.service';

@Injectable()
export class ProductsService {

  constructor(
    @InjectRepository(Product)
    private productRepo: Repository<Product>,
    private flashSaleEventsService: FlashSaleEventsService,
    private redis: RedisService,
  ) { }


  async create(createProductDto: CreateProductDto) {
    const event = await this.flashSaleEventsService.findOne(createProductDto.flashSaleEventId);

    if (!event) {
      throw new NotFoundException('Flash sale event not found');
    }

    const product = this.productRepo.create({
      name: createProductDto.name,
      price: createProductDto.price,
      totalStock: createProductDto.totalStock,
      flashSaleEvent: event,
    });

    const savedProduct = await this.productRepo.save(product);

    // Initialize Redis stock
    await this.redis.set(
      `stock:${savedProduct.id}`,
      savedProduct.totalStock.toString()
    );

    return savedProduct;
  }

  findAll() {
    return `This action returns all products`;
  }

  async findOne(id: number) {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    return `This action updates a #${id} product`;
  }

  remove(id: number) {
    return `This action removes a #${id} product`;
  }

  async getRemainingStock(productId: number): Promise<number> {
    const client = this.redis.getClient();

    // Get available stock from Redis
    const stock = await client.get(`stock:${productId}`);

    if (!stock) {
      // Fallback: fetch from DB if Redis not initialized
      const product = await this.findOne(productId);
      await client.set(`stock:${productId}`, product.totalStock.toString(), 'EX', 3600);
      return product.totalStock;
    }

    return parseInt(stock);
  }
}
