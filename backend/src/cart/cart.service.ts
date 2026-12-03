import { BadRequestException, Body, Controller, Delete, Get, Injectable, Module, Param, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsInt, IsString, Min } from 'class-validator';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../common/roles';
import { PrismaService } from '../prisma/prisma.service';

export class SetCartItemDto {
  @IsString() variantId: string;
  @IsInt() @Min(0) quantity: number; // 0 removes the line
}

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  private async cartId(userId: string) {
    const c = await this.prisma.cart.upsert({ where: { userId }, update: {}, create: { userId } });
    return c.id;
  }

  async get(userId: string) {
    const id = await this.cartId(userId);
    const cart = await this.prisma.cart.findUniqueOrThrow({
      where: { id },
      include: { items: { include: { variant: { include: { product: true } } }, orderBy: { id: 'asc' } } },
    });
    const items = cart.items.map((i) => ({
      variantId: i.variantId,
      quantity: i.quantity,
      size: i.variant.size,
      color: i.variant.color,
      stock: i.variant.stock,
      product: { id: i.variant.product.id, slug: i.variant.product.slug, name: i.variant.product.name, price: i.variant.product.price, image: i.variant.product.images[0] ?? null },
      lineTotal: i.variant.product.price * i.quantity,
    }));
    return { items, subtotal: items.reduce((s, i) => s + i.lineTotal, 0) };
  }

  async setItem(userId: string, dto: SetCartItemDto) {
    const cartId = await this.cartId(userId);
    if (dto.quantity === 0) {
      await this.prisma.cartItem.deleteMany({ where: { cartId, variantId: dto.variantId } });
      return this.get(userId);
    }
    const v = await this.prisma.variant.findUnique({ where: { id: dto.variantId }, include: { product: true } });
    if (!v || !v.product.active) throw new BadRequestException('Item not available');
    if (dto.quantity > v.stock) throw new BadRequestException(`Only ${v.stock} left in stock`);
    await this.prisma.cartItem.upsert({
      where: { cartId_variantId: { cartId, variantId: dto.variantId } },
      update: { quantity: dto.quantity },
      create: { cartId, variantId: dto.variantId, quantity: dto.quantity },
    });
    return this.get(userId);
  }

  async remove(userId: string, variantId: string) {
    return this.setItem(userId, { variantId, quantity: 0 });
  }

  async clear(userId: string) {
    const c = await this.prisma.cart.findUnique({ where: { userId } });
    if (c) await this.prisma.cartItem.deleteMany({ where: { cartId: c.id } });
  }
}

@ApiTags('cart') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('cart')
export class CartController {
  constructor(private cart: CartService) {}
  @Get() get(@CurrentUser() u: AuthUser) { return this.cart.get(u.id); }
  @Put('items') set(@CurrentUser() u: AuthUser, @Body() dto: SetCartItemDto) { return this.cart.setItem(u.id, dto); }
  @Delete('items/:variantId') remove(@CurrentUser() u: AuthUser, @Param('variantId') v: string) { return this.cart.remove(u.id, v); }
}

@Module({ controllers: [CartController], providers: [CartService], exports: [CartService] })
export class CartModule {}
