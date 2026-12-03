import { BadRequestException, Injectable } from '@nestjs/common';
import { PaymentMethod } from '@prisma/client';
import { CodProvider, PaymentProvider } from './payment-provider';

@Injectable()
export class PaymentsService {
  private providers = new Map<PaymentMethod, PaymentProvider>();

  constructor(cod: CodProvider) {
    this.register(cod);
    // Later: this.register(new PaymobProvider(...)) and PAYMOB is accepted automatically.
  }

  register(p: PaymentProvider) { this.providers.set(p.method, p); }

  available(): PaymentMethod[] { return [...this.providers.keys()]; }

  get(method: PaymentMethod): PaymentProvider {
    const p = this.providers.get(method);
    if (!p) throw new BadRequestException(`Payment method ${method} is not available yet`);
    return p;
  }
}
