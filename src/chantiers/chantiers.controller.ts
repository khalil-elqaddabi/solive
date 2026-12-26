import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Role, StatutChantier } from '../common/enums/index.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import { ChantiersService } from './chantiers.service.js';
import { CreateChantierDto } from './dto/create-chantier.dto.js';
import { UpdateChantierDto } from './dto/update-chantier.dto.js';

@ApiTags('Chantiers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('chantiers')
export class ChantiersController {
    constructor(private readonly chantiersService: ChantiersService) { }

    @ApiOperation({ summary: 'Create a chantier (conducteur/admin)' })
    @Roles(Role.CONDUCTEUR, Role.ADMIN)
    @Post()
    create(@Body() dto: CreateChantierDto, @Req() req: AuthenticatedRequest) {
        return this.chantiersService.create(dto, req.user!.sub);
    }

    @ApiOperation({ summary: 'List chantiers (chef: only assigned)' })
    @ApiQuery({ name: 'page', required: false, example: 1 })
    @ApiQuery({ name: 'limit', required: false, example: 10 })
    @ApiQuery({ name: 'status', required: false, enum: StatutChantier })
    @Get()
    findAll(
        @Req() req: AuthenticatedRequest,
        @Query('page') pageParam = '1',
        @Query('limit') limitParam = '10',
        @Query('status') status?: StatutChantier,
    ) {
        const page = Math.max(1, parseInt(pageParam, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(limitParam, 10) || 10));
        return this.chantiersService.findAll(req.user!, page, limit, status);
    }

    @ApiOperation({ summary: 'Get one chantier by id' })
    @Get(':id')
    findOne(
        @Param('id', ParseObjectIdPipe) id: string,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.chantiersService.findOne(id, req.user!);
    }

    @ApiOperation({ summary: 'Update a chantier (conducteur/admin)' })
    @Roles(Role.CONDUCTEUR, Role.ADMIN)
    @Patch(':id')
    update(
        @Param('id', ParseObjectIdPipe) id: string,
        @Body() dto: UpdateChantierDto,
    ) {
        return this.chantiersService.update(id, dto);
    }
}