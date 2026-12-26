import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Role } from '../common/enums/index.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import { CreateLotDto } from './dto/create-lot.dto.js';
import { UpdateLotDto } from './dto/update-lot.dto.js';
import { LotsService } from './lots.service.js';

@ApiTags('Lots')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class LotsController {
    constructor(private readonly lotsService: LotsService) { }

    @ApiOperation({ summary: 'Add a lot to a chantier (conducteur/admin)' })
    @Roles(Role.CONDUCTEUR, Role.ADMIN)
    @Post('chantiers/:id/lots')
    create(
        @Param('id', ParseObjectIdPipe) chantierId: string,
        @Body() dto: CreateLotDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.lotsService.create(chantierId, dto, req.user!);
    }

    @ApiOperation({ summary: 'List lots of a chantier with global progress' })
    @Get('chantiers/:id/lots')
    findByChantier(
        @Param('id', ParseObjectIdPipe) chantierId: string,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.lotsService.findByChantier(chantierId, req.user!);
    }

    @ApiOperation({ summary: 'Update a lot (conducteur/admin)' })
    @Roles(Role.CONDUCTEUR, Role.ADMIN)
    @Patch('lots/:id')
    update(
        @Param('id', ParseObjectIdPipe) id: string,
        @Body() dto: UpdateLotDto,
    ) {
        return this.lotsService.update(id, dto);
    }
}