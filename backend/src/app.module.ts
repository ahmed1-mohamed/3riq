import { Module } from '@nestjs/common';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { CartModule } from './cart/cart.module';
import { NotificationsModule } from './notifications/notifications.service';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { PrismaModule } from './prisma/prisma.service';
import { ProductsModule } from './products/products.module';
import { ShippingModule } from './shipping/shipping.module';

@Module({ imports: [PrismaModule, NotificationsModule, AuthModule, ProductsModule, CartModule, ShippingModule, PaymentsModule, OrdersModule, AdminModule] })
export class AppModule {}
