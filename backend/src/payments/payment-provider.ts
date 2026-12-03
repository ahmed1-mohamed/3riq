import { Injectable } from '@nestjs/common';
import { PaymentMethod, PaymentStatus } from '@prisma/client';

export interface PaymentRequest {
  orderId: string;
  orderNumber: number;
  amount: number; // EGP integer
  customer: { name: string; phone: string };
}

export interface PaymentInit {
  status: PaymentStatus;
  /** For online providers (e.g. Paymob): URL the customer is redirected to. */
  redirectUrl?: string;
}

/** Implement this to add a payment gateway (e.g. Paymob) and register it in PaymentsService. */
export interface PaymentProvider {
  readonly method: PaymentMethod;
  init(req: PaymentRequest): Promise<PaymentInit>;
}

@Injectable()
export class CodProvider implements PaymentProvider {
  readonly method = PaymentMethod.COD;
  async init(): Promise<PaymentInit> {
    return { status: PaymentStatus.UNPAID }; // paid in cash on delivery
  }
}
