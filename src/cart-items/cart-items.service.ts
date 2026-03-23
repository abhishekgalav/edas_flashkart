import { forwardRef, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartItem } from './entities/cart-item.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartsService } from 'src/carts/carts.service';
import { ProductsService } from 'src/products/products.service';

@Injectable()
export class CartItemsService {
  constructor(
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @Inject(forwardRef(() => CartsService)) private cartsService: CartsService,
    private productService: ProductsService,
  ) { }

  async addItem(dto: CreateCartItemDto): Promise<CartItem> {
    const cart = await this.cartsService.findOne(dto.cartId);
    if (!cart) throw new NotFoundException('Cart not found');

    const product = await this.productService.findOne(dto.productId);
    if (!product) throw new NotFoundException('Product not found');

    let cartItem = await this.cartItemRepository.findOne({
      where: {
        cart: { id: dto.cartId },
        product: { id: dto.productId },
      },
    });

    if (cartItem) {
      cartItem.quantity += dto.quantity;
    } else {
      cartItem = this.cartItemRepository.create({
        cart: { id: dto.cartId } as any,
        product: { id: dto.productId } as any,
        quantity: dto.quantity,
      });
    }

    return await this.cartItemRepository.save(cartItem);
  }

  async updateItem(id: number, dto: UpdateCartItemDto, userId: number): Promise<CartItem> {
    const cartItem = await this.cartItemRepository.findOne({
      where: { id },
      relations: ['cart', 'product'],
    });
    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    if (dto.quantity !== undefined) {
      cartItem.quantity = dto.quantity;
    }
   
    const result = await this.cartItemRepository.save(cartItem);
    console.log('Saved cart item:', result);
    if (dto.quantity !== undefined) {
      cartItem.quantity = dto.quantity;

      // Refresh Redis reservation and Bull job
      await this.cartsService.refreshReservation(
        userId,
        cartItem.product.id,
        cartItem.cart,
        cartItem.quantity,
      );
    }
    return result;
  }

  async removeItem(id: number): Promise<{ message: string }> {
    const cartItem = await this.cartItemRepository.findOne({ where: { id } });
    if (!cartItem) throw new NotFoundException('Cart item not found');
    await this.cartItemRepository.remove(cartItem);

    return { message: 'Cart item removed successfully' };
  }

  async getItemsByCart(cartId: number): Promise<CartItem[]> {
    const cart = await this.cartsService.findOne(cartId);
    if (!cart) throw new NotFoundException('Cart not found');
    return cart.items;
  }

  async delete(cartId: number) {
    const cart = await this.cartsService.findOne(cartId);
    if (!cart) throw new NotFoundException('Cart not found');
    await this.cartItemRepository.remove(cart.items);
  }
}
