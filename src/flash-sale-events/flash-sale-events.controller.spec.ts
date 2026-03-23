import { Test, TestingModule } from '@nestjs/testing';
import { FlashSaleEventsController } from './flash-sale-events.controller';
import { FlashSaleEventsService } from './flash-sale-events.service';

describe('FlashSaleEventsController', () => {
  let controller: FlashSaleEventsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FlashSaleEventsController],
      providers: [FlashSaleEventsService],
    }).compile();

    controller = module.get<FlashSaleEventsController>(FlashSaleEventsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
