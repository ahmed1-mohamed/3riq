import { Controller, Get, Module } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CodProvider } from './payment-provider';
import { PaymentsService } from './payments.service';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private payments: PaymentsService) {}
  @Get('methods') methods() { return { methods: this.payments.available() }; }
}

@Module({ controllers: [PaymentsController], providers: [PaymentsService, CodProvider], exports: [PaymentsService] })
export class PaymentsModule {}
