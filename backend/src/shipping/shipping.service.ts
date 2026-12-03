import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { IsInt, IsString, Min } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service';

export class UpsertRateDto {
  @IsString() governorate: string;
  @IsInt() @Min(0) price: number;
}

@Injectable()
export class ShippingService {
  constructor(private prisma: PrismaService) {}

  list() { return this.prisma.shippingRate.findMany({ orderBy: { governorate: 'asc' } }); }

  async priceFor(governorate: string): Promise<number> {
    const r = await this.prisma.shippingRate.findUnique({ where: { governorate } });
    if (!r) throw new BadRequestException(`We do not ship to "${governorate}" yet`);
    return r.price;
  }

  upsert(dto: UpsertRateDto) {
    return this.prisma.shippingRate.upsert({ where: { governorate: dto.governorate }, update: { price: dto.price }, create: dto });
  }

  async remove(governorate: string) {
    const r = await this.prisma.shippingRate.findUnique({ where: { governorate } });
    if (!r) throw new NotFoundException();
    await this.prisma.shippingRate.delete({ where: { governorate } });
    return { deleted: true };
  }
}
