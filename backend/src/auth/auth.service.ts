import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  private sign(u: { id: string; email: string; role: string }) {
    return this.jwt.sign({ sub: u.id, email: u.email, role: u.role });
  }

  private publicUser(u: { id: string; email: string; name: string; phone: string | null; role: string }) {
    return { id: u.id, email: u.email, name: u.name, phone: u.phone, role: u.role };
  }

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) throw new ConflictException('Email already registered');
    const user = await this.prisma.user.create({
      data: { email, name: dto.name, phone: dto.phone, passwordHash: await bcrypt.hash(dto.password, 10) },
    });
    return { accessToken: this.sign(user), user: this.publicUser(user) };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Invalid email or password');
    return { accessToken: this.sign(user), user: this.publicUser(user) };
  }

  async me(id: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id } });
    return this.publicUser(user);
  }
}
