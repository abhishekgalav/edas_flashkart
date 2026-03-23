import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateFlashSaleEventDto } from './dto/create-flash-sale-event.dto';
import { UpdateFlashSaleEventDto } from './dto/update-flash-sale-event.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { FlashSaleEvent } from './entities/flash-sale-event.entity';
import { LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { RedisService } from 'src/redis/redis.service';

@Injectable()
export class FlashSaleEventsService {
  constructor(
    @InjectRepository(FlashSaleEvent)
    private eventRepo: Repository<FlashSaleEvent>,
    private redis: RedisService
  ) { }

  async create(dto: CreateFlashSaleEventDto) {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (start >= end) {
      throw new BadRequestException(
        'Start time must be before end time',
      );
    }

    const event = this.eventRepo.create({
      startTime: start,
      endTime: end,
    });

    return await this.eventRepo.save(event);
  }

  async findAll() {
    return this.eventRepo.find({
      relations: ['products'],
    });
  }

  async findOne(id: number) {
    return await this.eventRepo.findOne({ where: { id } });
  }

  // async getActiveEvent() {
  //   const now = new Date();

  //   return this.eventRepo.findOne({
  //     where: {
  //       startTime: LessThanOrEqual(now),
  //       endTime: MoreThanOrEqual(now),
  //     },
  //     relations: ['products'],
  //   });
  // }

  async getActiveEvent() {
    const client = this.redis.getClient();

    // 1️⃣ Try cache
    const cached = await client.get('flashsale:active:event');

    if (cached) {
      return JSON.parse(cached);
    }

    // 2️⃣ DB fallback
    const now = new Date();

    const event = await this.eventRepo.findOne({
      where: {
        startTime: LessThanOrEqual(now),
        endTime: MoreThanOrEqual(now),
      },
      relations: ['products'],
    });

    if (event) {
      // 3️⃣ Cache it with short TTL
      await client.set(
        'flashsale:active:event',
        JSON.stringify(event),
        'EX',
        10 // 10 seconds cache
      );
    }

    return event;
  }
}
