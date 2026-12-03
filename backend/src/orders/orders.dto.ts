import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsEnum, IsInt, IsOptional, IsString, Matches, Max, Min, MinLength, ValidateNested } from 'class-validator';
import { OrderStatus, PaymentMethod } from '@prisma/client';
import { PageQuery } from '../common/pagination';

export class OrderLineDto {
  @IsString() variantId: string;
  @IsInt() @Min(1) @Max(20) quantity: number;
}

export class CreateOrderDto {
  @IsString() @MinLength(2) customerName: string;
  @Matches(/^01[0125][0-9]{8}$/, { message: 'phone must be an Egyptian mobile number like 01012345678' }) phone: string;
  @IsString() governorate: string;
  @IsString() @MinLength(2) city: string;
  @IsString() @MinLength(5) address: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsEnum(PaymentMethod) paymentMethod?: PaymentMethod;
  @ApiPropertyOptional({ description: 'If omitted, the order is created from the saved cart.' })
  @IsOptional() @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => OrderLineDto)
  items?: OrderLineDto[];
}

export class UpdateStatusDto {
  @IsEnum(OrderStatus) status: OrderStatus;
}

export class OrderQuery extends PageQuery {
  @ApiPropertyOptional({ enum: OrderStatus }) @IsOptional() @IsEnum(OrderStatus) status?: OrderStatus;
}
