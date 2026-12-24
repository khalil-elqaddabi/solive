import { Controller, Body, Post, Get, Req, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import type { AuthenticatedRequest } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { Roles } from './decorators/roles.decorator.js';
import { Role } from '../common/enums/role.enum.js';


@Controller('auth')
export class AuthController {

    constructor(private readonly authService: AuthService) { }

    @Post("login")
    async login(@Body() loginDto: LoginDto) {
        return this.authService.login(loginDto.email, loginDto.password)
    }



    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @Get('me')
    me(@Req() request: AuthenticatedRequest) {
        return request.user;
    }
}