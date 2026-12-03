import { Body, Controller, Delete, Get, Module, Param, Patch, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard, Roles, RolesGuard } from '../common/roles';
import { OrderQuery, UpdateStatusDto } from '../orders/orders.dto';
import { OrdersModule } from '../orders/orders.module';
import { OrdersService } from '../orders/orders.service';
import { NotificationsService } from '../notifications/notifications.service';
import { UploadedImage, UploadsService, MAX_UPLOAD_BYTES } from '../uploads/uploads.service';
import { AdminService } from './admin.service';
import { CreateProductDto, VariantInput, ProductQuery, SetStockDto, UpdateProductDto } from '../products/products.dto';
import { ProductsModule } from '../products/products.module';
import { ProductsService } from '../products/products.service';
import { ShippingModule } from '../shipping/shipping.module';
import { ShippingService, UpsertRateDto } from '../shipping/shipping.service';

@ApiTags('admin') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN') @Controller('admin')
export class AdminController {
  constructor(
    private products: ProductsService, private orders: OrdersService, private shipping: ShippingService,
    private admin: AdminService, private uploads: UploadsService, private notifications: NotificationsService,
  ) {}

  @Get('stats') stats() { return this.admin.stats(); }
  @Get('notifications') notificationLog() { return this.notifications.recent(30); }
  @Post('uploads')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 } }))
  upload(@UploadedFile() file: UploadedImage) { return this.uploads.save(file); }
  @Post('products/:id/variants') addVariant(@Param('id') id: string, @Body() dto: VariantInput) { return this.products.addVariant(id, dto); }

  @Get('products') listProducts(@Query() q: ProductQuery) { return this.products.list(q, true); }
  @Post('products') createProduct(@Body() dto: CreateProductDto) { return this.products.create(dto); }
  @Patch('products/:id') updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto) { return this.products.update(id, dto); }
  @Delete('products/:id') deleteProduct(@Param('id') id: string) { return this.products.remove(id); }
  @Patch('variants/:id/stock') setStock(@Param('id') id: string, @Body() dto: SetStockDto) { return this.products.setStock(id, dto.stock); }

  @Get('orders') listOrders(@Query() q: OrderQuery) { return this.orders.list(q); }
  @Get('orders/:id') order(@Param('id') id: string) { return this.orders.getAny(id); }
  @Patch('orders/:id/status') status(@Param('id') id: string, @Body() dto: UpdateStatusDto) { return this.orders.setStatus(id, dto.status); }

  @Put('shipping') upsertRate(@Body() dto: UpsertRateDto) { return this.shipping.upsert(dto); }
  @Delete('shipping/:governorate') removeRate(@Param('governorate') g: string) { return this.shipping.remove(g); }
}

@Module({ imports: [ProductsModule, OrdersModule, ShippingModule], controllers: [AdminController], providers: [AdminService, UploadsService] })
export class AdminModule {}
