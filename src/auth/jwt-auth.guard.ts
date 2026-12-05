import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly jwt: JwtService) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = this.ambilToken(request);

        if (!token) {
            throw new UnauthorizedException('Token tidak ditemukan');
        }

        try {
            request.user = await this.jwt.verifyAsync(token);
        } catch {
            throw new UnauthorizedException('Token tidak valid atau sudah kedaluwarsa');
        }

        return true;
    }

    private ambilToken(request: any): string | null {
        const header = request.headers.authorization;

        if (!header) {
            return null;
        }

        const bagian = header.split(' ');

        if (bagian[0] !== 'Bearer' || !bagian[1]) {
            return null;
        }

        return bagian[1];
    }
}