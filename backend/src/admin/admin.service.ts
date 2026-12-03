import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export const LOW_STOCK = 3;

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async stats() {
    const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
    const [byStatus, revenue, today, lowStock, products] = await Promise.all([
      this.prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.order.aggregate({ where: { status: 'DELIVERED' }, _sum: { total: true } }),
      this.prisma.order.count({ where: { createdAt: { gte: startOfDay } } }),
      this.prisma.variant.findMany({
        where: { stock: { lte: LOW_STOCK }, product: { active: true } },
        include: { product: { select: { id: true, name: true } } },
        orderBy: [{ stock: 'asc' }, { sku: 'asc' }],
        take: 30,
      }),
      this.prisma.product.count({ where: { active: true } }),
    ]);
    return {
      orders: Object.fromEntries(byStatus.map((r) => [r.status, r._count._all])),
      deliveredRevenue: revenue._sum.total ?? 0,
      ordersToday: today,
      activeProducts: products,
      lowStockThreshold: LOW_STOCK,
      lowStock: lowStock.map((v) => ({ variantId: v.id, productId: v.product.id, product: v.product.name, size: v.size, color: v.color, stock: v.stock })),
    };
  }
}
