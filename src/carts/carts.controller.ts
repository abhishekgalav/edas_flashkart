import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Req, ParseIntPipe } from '@nestjs/common';
import { CartsService } from './carts.service';
import { CreateCartDto, ReserveCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('Cart')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('carts')
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}

  @Post('reserve')
  @ApiOperation({ summary: 'Reserve a product in user cart' })
  @ApiBody({ type: ReserveCartDto })
  @ApiResponse({ status: 201, description: 'Product reserved successfully' })
  @ApiResponse({ status: 400, description: 'Invalid request' })
  reserve(@Req() req, @Body() body: ReserveCartDto) {
    const userId = req.user.userId; // assuming JWT auth with payload { userId }
    return this.cartsService.reserve(userId, body.productId, body.quantity);
  }

  // 🔹 Get cart by user
  @Get()
  @ApiOperation({ summary: 'Get cart of a user' })
  @ApiResponse({ status: 200, description: 'User cart retrieved successfully' })
  getCart(@Req() req: any) {
    const userId = req.user.userId; // assuming JWT auth with payload { userId }
    return this.cartsService.getCartByUser(userId);
  }

    // ➖ Remove item from cart
  @Delete('remove/:productId')
  @ApiOperation({ summary: 'Remove a product from user cart' })
  @ApiParam({ name: 'productId', description: 'ID of the product to remove', example: 1 })
  @ApiResponse({ status: 200, description: 'Product removed from cart successfully' })
  async removeItem(
    @Req() req: any,
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    const userId = req.user.userId;

    const result = await this.cartsService.removeFromCart(userId, productId);
    return { success: true, data: result };
  }
}
