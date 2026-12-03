import { Global, Injectable, Logger, Module } from '@nestjs/common';
import { NotificationStatus } from '@prisma/client';
import { env } from '../config/env';
import { PrismaService } from '../prisma/prisma.service';
import { cloudPayload, messageFor, OrderEvent, toWhatsappNumber } from './whatsapp';

interface OrderLike { id: string; number: number; phone: string; customerName: string }

@Injectable()
export class NotificationsService {
  private logger = new Logger('WhatsApp');
  constructor(private prisma: PrismaService) {}

  /** Never throws and never blocks an order. Safe to call without await. */
  async orderEvent(order: OrderLike, event: OrderEvent): Promise<void> {
    try {
      const cfg = env();
      if (cfg.WHATSAPP_MODE === 'off') return;
      const msg = messageFor(event, order.customerName, order.number);
      const to = toWhatsappNumber(order.phone);
      if (!msg || !to) return;

      let status: NotificationStatus = 'LOGGED';
      let error: string | undefined;
      if (cfg.WHATSAPP_MODE === 'cloud') {
        if (!cfg.WHATSAPP_TOKEN || !cfg.WHATSAPP_PHONE_NUMBER_ID) {
          status = 'SKIPPED';
          error = 'WHATSAPP_MODE=cloud but WHATSAPP_TOKEN or WHATSAPP_PHONE_NUMBER_ID is missing. Nothing was sent.';
        } else {
          try {
            const res = await fetch(`https://graph.facebook.com/${cfg.WHATSAPP_API_VERSION}/${cfg.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
              method: 'POST',
              headers: { Authorization: `Bearer ${cfg.WHATSAPP_TOKEN}`, 'Content-Type': 'application/json' },
              body: JSON.stringify(cloudPayload(to, msg, cfg.WHATSAPP_TEMPLATE_LANG)),
            });
            if (res.ok) status = 'SENT';
            else { status = 'FAILED'; error = `HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`; }
          } catch (e) {
            status = 'FAILED';
            error = e instanceof Error ? e.message : 'request failed';
          }
        }
      }
      this.logger.log(`[${status}] order #${order.number} ${event} -> +${to}: ${msg.body}${error ? ` (${error})` : ''}`);
      await this.prisma.notification.create({
        data: { orderId: order.id, event, to: `+${to}`, template: msg.template, body: msg.body, status, error },
      });
    } catch (e) {
      this.logger.warn(`Notification skipped: ${e instanceof Error ? e.message : e}`);
    }
  }

  recent(limit = 30) {
    return this.prisma.notification.findMany({ orderBy: { createdAt: 'desc' }, take: limit, include: { order: { select: { number: true } } } });
  }
}

@Global()
@Module({ providers: [NotificationsService], exports: [NotificationsService] })
export class NotificationsModule {}
