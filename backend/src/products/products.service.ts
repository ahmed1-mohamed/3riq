import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { paged } from '../common/pagination';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, ProductQuery, UpdateProductDto } from './products.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async list(q: ProductQuery, includeInactive = false) {
    const where: Prisma.ProductWhereInput = {
      ...(includeInactive ? {} : { active: true }),
      ...(q.category ? { category: q.category } : {}),
      ...(q.q ? { name: { contains: q.q, mode: 'insensitive' } } : {}),
      ...(q.minPrice !== undefined || q.maxPrice !== undefined ? { price: { gte: q.minPrice, lte: q.maxPrice } } : {}),
      ...(q.size || q.color
        ? { variants: { some: { ...(q.size ? { size: q.size } : {}), ...(q.color ? { color: q.color } : {}), stock: { gt: 0 } } } }
        : {}),
    };
    const orderBy: Prisma.ProductOrderByWithRelationInput =
      q.sort === 'price_asc' ? { price: 'asc' } : q.sort === 'price_desc' ? { price: 'desc' } : { createdAt: 'desc' };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({ where, orderBy, skip: (q.page - 1) * q.pageSize, take: q.pageSize, include: { variants: true } }),
      this.prisma.product.count({ where }),
    ]);
    return paged(items, total, q);
  }

  async bySlug(slug: string, includeInactive = false) {
    const p = await this.prisma.product.findUnique({ where: { slug }, include: { variants: true } });
    if (!p || (!p.active && !includeInactive)) throw new NotFoundException('Product not found');
    return p;
  }

  async create(dto: CreateProductDto) {
    const { variants, ...data } = dto;
    try {
      return await this.prisma.product.create({ data: { ...data, variants: { create: variants } }, include: { variants: true } });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new ConflictException('Slug, SKU or size/color already exists');
      throw e;
    }
  }

  async update(id: string, dto: UpdateProductDto) {
    await this.exists(id);
    return this.prisma.product.update({ where: { id }, data: dto, include: { variants: true } });
  }

  async remove(id: string) {
    await this.exists(id);
    // Products that appear in orders are deactivated instead of deleted so order history stays intact.
    const used = await this.prisma.orderItem.count({ where: { variant: { productId: id } } });
    if (used > 0) {
      await this.prisma.product.update({ where: { id }, data: { active: false } });
      return { deleted: false, deactivated: true };
    }
    await this.prisma.product.delete({ where: { id } });
    return { deleted: true, deactivated: false };
  }

  async setStock(variantId: string, stock: number) {
    const v = await this.prisma.variant.findUnique({ where: { id: variantId } });
    if (!v) throw new NotFoundException('Variant not found');
    return this.prisma.variant.update({ where: { id: variantId }, data: { stock } });
  }

  async addVariant(productId: string, v: { size: string; color: string; sku: string; stock: number }) {
    await this.exists(productId);
    try {
      return await this.prisma.variant.create({ data: { ...v, productId } });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new ConflictException('SKU or size/color already exists for this product');
      throw e;
    }
  }

  private async exists(id: string) {
    if (!(await this.prisma.product.findUnique({ where: { id }, select: { id: true } }))) throw new NotFoundException('Product not found');
  }
}
