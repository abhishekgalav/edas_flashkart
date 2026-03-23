import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CheckoutDto } from './dto/check-out.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@ApiTags('Cart')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) { }

  @Post('checkout')
  @ApiOperation({ summary: 'Checkout cart and place order' })
  @ApiBody({ type: CheckoutDto })
  @Post('checkout')
  checkout(@Req() req, @Body() dto: CheckoutDto) {
    return this.ordersService.checkout(req.user.userId, dto.idempotencyKey);
  }
 }
