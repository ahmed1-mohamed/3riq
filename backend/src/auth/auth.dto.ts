import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail() email: string;
  @IsString() @MinLength(8) @MaxLength(72) password: string;
  @IsString() @MinLength(2) @MaxLength(80) name: string;
  @IsOptional() @Matches(/^01[0125][0-9]{8}$/, { message: 'phone must be an Egyptian mobile number like 01012345678' })
  phone?: string;
}

export class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}
