import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, PaymentMethod, Prisma } from '@prisma/client';
import { CartService } from '../cart/cart.module';
import { paged } from '../common/pagination';
import { NotificationsService } from '../notifications/notifications.service';
import { PaymentsService } from '../payments/payments.service';
import { PrismaService } from '../prisma/prisma.service';
import { ShippingService } from '../shipping/shipping.service';
import { CreateOrderDto, OrderQuery } from './orders.dto';
import { canTransition, computeTotals, mergeLines, restocksOnTransition } from './order-logic';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    private cart: CartService,
    private shipping: ShippingService,
    private payments: PaymentsService,
    private notifications: NotificationsService,
  ) {}

  async create(userId: string, dto: CreateOrderDto) {
    const method = dto.paymentMethod ?? PaymentMethod.COD;
    const provider = this.payments.get(method);

    let lines = dto.items;
    let fromCart = false;
    if (!lines) {
      const c = await this.cart.get(userId);
      lines = c.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }));
      fromCart = true;
    }
    if (!lines.length) throw new BadRequestException('Your cart is empty');
    lines = mergeLines(lines);

    const shippingFee = await this.shipping.priceFor(dto.governorate);

    const order = await this.prisma.$transaction(async (tx) => {
      const variants = await tx.variant.findMany({ where: { id: { in: lines!.map((l) => l.variantId) } }, include: { product: true } });
      const byId = new Map(variants.map((v) => [v.id, v]));
      const priced: { variantId: string; productName: string; size: string; color: string; unitPrice: number; quantity: number }[] = [];
      for (const l of lines!) {
        const v = byId.get(l.variantId);
        if (!v || !v.product.active) throw new BadRequestException('An item in your order is no longer available');
        // Atomic guard: decrement only if enough stock remains, so concurrent orders cannot oversell.
        const res = await tx.variant.updateMany({ where: { id: v.id, stock: { gte: l.quantity } }, data: { stock: { decrement: l.quantity } } });
        if (res.count === 0) throw new ConflictException(`Not enough stock for ${v.product.name} (${v.size} / ${v.color})`);
        priced.push({ variantId: v.id, productName: v.product.name, size: v.size, color: v.color, unitPrice: v.product.price, quantity: l.quantity });
      }
      const totals = computeTotals(priced, shippingFee);
      return tx.order.create({
        data: {
          userId,
          paymentMethod: method,
          customerName: dto.customerName,
          phone: dto.phone,
          governorate: dto.governorate,
          city: dto.city,
          address: dto.address,
          notes: dto.notes,
          ...totals,
          items: { create: priced },
        },
        include: { items: true },
      });
    });

    const init = await provider.init({ orderId: order.id, orderNumber: order.number, amount: order.total, customer: { name: order.customerName, phone: order.phone } });
    const final = await this.prisma.order.update({ where: { id: order.id }, data: { paymentStatus: init.status }, include: { items: true } });
    if (fromCart) await this.cart.clear(userId);
    void this.notifications.orderEvent(final, 'RECEIVED');
    return { ...final, redirectUrl: init.redirectUrl };
  }

  async listMine(userId: string, q: OrderQuery) {
    return this.list(q, { userId });
  }

  async list(q: OrderQuery, extra: Prisma.OrderWhereInput = {}) {
    const where: Prisma.OrderWhereInput = { ...extra, ...(q.status ? { status: q.status } : {}) };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (q.page - 1) * q.pageSize, take: q.pageSize, include: { items: true, user: { select: { email: true } } } }),
      this.prisma.order.count({ where }),
    ]);
    return paged(items, total, q);
  }

  async getMine(userId: string, id: string) {
    const o = await this.prisma.order.findUnique({ where: { id }, include: { items: true } });
    if (!o) throw new NotFoundException('Order not found');
    if (o.userId !== userId) throw new ForbiddenException();
    return o;
  }

  async getAny(id: string) {
    const o = await this.prisma.order.findUnique({ where: { id }, include: { items: true, user: { select: { email: true, name: true } } } });
    if (!o) throw new NotFoundException('Order not found');
    return o;
  }

  /** Customers may cancel their own order only while it is still PENDING. */
  async cancelMine(userId: string, id: string) {
    const o = await this.getMine(userId, id);
    if (o.status !== 'PENDING') throw new BadRequestException('Only pending orders can be cancelled. Please contact us.');
    return this.setStatus(id, 'CANCELLED');
  }

  async setStatus(id: string, to: OrderStatus) {
    const updated = await this.prisma.$transaction(async (tx) => {
      const o = await tx.order.findUnique({ where: { id }, include: { items: true } });
      if (!o) throw new NotFoundException('Order not found');
      if (!canTransition(o.status, to)) throw new BadRequestException(`Cannot move an order from ${o.status} to ${to}`);
      if (restocksOnTransition(o.status, to)) {
        for (const i of o.items) await tx.variant.update({ where: { id: i.variantId }, data: { stock: { increment: i.quantity } } });
      }
      return tx.order.update({
        where: { id },
        data: { status: to, ...(to === 'DELIVERED' && o.paymentMethod === 'COD' ? { paymentStatus: 'PAID' } : {}) },
        include: { items: true },
      });
    });
    void this.notifications.orderEvent(updated, to);
    return updated;
  }
}
