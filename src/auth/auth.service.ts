import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { UsersService } from '../users/users.service.js';
import { JwtPayload } from '../common/interfaces/jwt-payload.interface.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService
    ) { }

    async login(email: string, password: string) {
        const user = await this.usersService.findByEmail(email)

        if (!user || !user.active) {
            throw new UnauthorizedException("Invalid credentials")
        }

        const passwordMatches = await compare(password, user.password)

        if (!passwordMatches) {
            throw new UnauthorizedException("invalid credentials")
        }

        const payload: JwtPayload = {
            sub: user._id.toString(),
            email: user.email,
            role: user.role
        }

        return {
            accessToken: this.jwtService.sign(payload),
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
            }
        }
    }
}
