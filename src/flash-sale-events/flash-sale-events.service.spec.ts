import { Test, TestingModule } from '@nestjs/testing';
import { FlashSaleEventsService } from './flash-sale-events.service';

describe('FlashSaleEventsService', () => {
  let service: FlashSaleEventsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FlashSaleEventsService],
    }).compile();

    service = module.get<FlashSaleEventsService>(FlashSaleEventsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
