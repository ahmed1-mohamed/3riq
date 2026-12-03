import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProductQuery } from './products.dto';
import { ProductsService } from './products.service';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private products: ProductsService) {}
  @Get() list(@Query() q: ProductQuery) { return this.products.list(q); }
  @Get(':slug') one(@Param('slug') slug: string) { return this.products.bySlug(slug); }
}
