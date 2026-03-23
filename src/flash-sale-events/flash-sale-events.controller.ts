import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { FlashSaleEventsService } from './flash-sale-events.service';
import { CreateFlashSaleEventDto } from './dto/create-flash-sale-event.dto';
import { UpdateFlashSaleEventDto } from './dto/update-flash-sale-event.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@ApiTags('Flash Sale Events')
@Controller('flash-sale-events')
export class FlashSaleEventsController {
  constructor(private readonly flashSaleEventsService: FlashSaleEventsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Create a flash sale event' })
  @ApiBody({ type: CreateFlashSaleEventDto })
  @ApiResponse({
    status: 201,
    description: 'Flash sale event created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid time range',
  })
  async create(@Body() dto: CreateFlashSaleEventDto) {
    const event = await this.flashSaleEventsService.create(dto);

    return {
      success: true,
      data: event,
      message: 'Flash sale event created successfully',
      timestamp: new Date().toISOString(),
    };
  }

  @Get()
  @ApiOperation({ summary: 'Get all flash sale events' })
  async findAll() {
    const events = await this.flashSaleEventsService.findAll();

    return {
      success: true,
      data: events,
      message: 'Events fetched successfully',
    };
  }

  @Get('active')
  @ApiOperation({ summary: 'Get active flash sale event' })
  async getActive() {
    const event = await this.flashSaleEventsService.getActiveEvent();

    return {
      success: true,
      data: event,
      message: 'Active event fetched',
    };
  }
}
