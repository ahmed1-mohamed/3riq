import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize, IsArray, IsBoolean, IsInt, IsOptional, IsString, Matches, Min, MinLength, ValidateNested,
} from 'class-validator';
import { PageQuery } from '../common/pagination';

export class ProductQuery extends PageQuery {
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional({ description: 'Search in name' }) @IsOptional() @IsString() q?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() size?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() color?: string;
  @ApiPropertyOptional({ description: 'Min price, EGP' }) @IsOptional() @Type(() => Number) @IsInt() @Min(0) minPrice?: number;
  @ApiPropertyOptional({ description: 'Max price, EGP' }) @IsOptional() @Type(() => Number) @IsInt() @Min(0) maxPrice?: number;
  @ApiPropertyOptional({ enum: ['newest', 'price_asc', 'price_desc'] }) @IsOptional() @IsString() sort?: 'newest' | 'price_asc' | 'price_desc';
}

export class VariantInput {
  @IsString() @MinLength(1) size: string;
  @IsString() @MinLength(1) color: string;
  @IsString() @MinLength(2) sku: string;
  @IsInt() @Min(0) stock: number;
}

export class CreateProductDto {
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug must be lowercase-with-dashes' }) slug: string;
  @IsString() @MinLength(2) name: string;
  @IsString() description: string;
  @IsOptional() @IsString() descriptionAr?: string;
  @IsString() category: string;
  @ApiPropertyOptional({ description: 'EGP, whole pounds' }) @IsInt() @Min(1) price: number;
  @IsArray() @IsString({ each: true }) images: string[];
  @IsOptional() @IsBoolean() active?: boolean;
  @IsArray() @ArrayMinSize(1) @ValidateNested({ each: true }) @Type(() => VariantInput) variants: VariantInput[];
}

export class UpdateProductDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() descriptionAr?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsInt() @Min(1) price?: number;
  @IsOptional() @IsArray() @IsString({ each: true }) images?: string[];
  @IsOptional() @IsBoolean() active?: boolean;
}

export class SetStockDto {
  @IsInt() @Min(0) stock: number;
}
