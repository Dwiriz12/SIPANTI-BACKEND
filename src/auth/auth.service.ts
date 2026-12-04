import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
    import { JwtService } from '@nestjs/jwt';
    import * as bcrypt from 'bcrypt';
    import { PrismaService } from '../prisma/prisma.service.js';
    import { LoginDto } from './dto/login.dto.js';
    import { RegisterDto } from './dto/register.dto.js';

    @Injectable()
    export class AuthService {
        constructor(
            private readonly prisma: PrismaService,
            private readonly jwt: JwtService,
        ) { }

        async register(dto: RegisterDto) {
            const email = dto.email.toLowerCase().trim();

            const sudahAda = await this.prisma.user.findUnique({
                where: { email },
            });

            if (sudahAda) {
                throw new ConflictException('Email sudah terdaftar');
            }

            const passwordHash = await bcrypt.hash(dto.password, 10);

            return this.prisma.user.create({
                data: {
                    nama: dto.nama,
                    email,
                    passwordHash,
                },
                select: {
                    id: true,
                    nama: true,
                    email: true,
                    createdAt: true,
                },
            });
        }

        async login(dto: LoginDto) {
            const email = dto.email.toLowerCase().trim();

            const user = await this.prisma.user.findUnique({
                where: { email },
            });

            if (!user) {
                throw new UnauthorizedException('Email atau password salah');
            }

            const cocok = await bcrypt.compare(dto.password, user.passwordHash);

            if (!cocok) {
                throw new UnauthorizedException('Email atau password salah');
            }

            const accessToken = await this.jwt.signAsync({
                sub: user.id,
                email: user.email,
            });

            return {
                accessToken,
                user: {
                    id: user.id,
                    nama: user.nama,
                    email: user.email,
                },
            };
        }
    }