import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { CartItemsService } from './cart-items.service';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CartItemResponseDto } from './dto/cart-item-response.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';


@ApiTags('Cart Items')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('cart-items')
export class CartItemsController {
  constructor(private readonly cartItemsService: CartItemsService,) { }

  @Patch(':id')
  @ApiOperation({ summary: 'Update quantity of a cart item' })
  @ApiParam({ name: 'id', description: 'Cart item ID', example: 1 })
  @ApiBody({ type: UpdateCartItemDto })
  @ApiResponse({ status: 200, description: 'Cart item updated', type: CartItemResponseDto })
 async updateCartItem(
  @Param('id') id: number,
  @Body() dto: UpdateCartItemDto,
  @Request() req
) {
  const userId = req.user.userId;

  const updatedItem = await this.cartItemsService.updateItem(id, dto, userId)

  return { message: 'Cart updated', item: updatedItem };
}


  @Delete(':id')
  @ApiOperation({ summary: 'Remove an item from the cart' })
  @ApiParam({ name: 'id', description: 'Cart item ID', example: 1 })
  @ApiResponse({ status: 200, description: 'Cart item removed successfully' })
  removeItem(@Param('id') id: number) {
    return this.cartItemsService.removeItem(id);
  }

  @Get(':cartId/items')
  @ApiOperation({ summary: 'Get all items in a cart' })
  @ApiParam({ name: 'cartId', description: 'Cart ID', example: 1 })
  @ApiResponse({
    status: 200,
    description: 'List of cart items',
    type: [CartItemResponseDto],
  })
  getItems(@Param('cartId') cartId: number) {
    return this.cartItemsService.getItemsByCart(cartId);
  }
}
