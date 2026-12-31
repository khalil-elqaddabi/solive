import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Role } from '../common/enums/index.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import { CreateIncidentDto } from './dto/create-incident.dto.js';
import { CloseIncidentDto } from './dto/close-incident.dto.js';
import { IncidentsService } from './incidents.service.js';

@ApiTags('Incidents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class IncidentsController {
    constructor(private readonly incidentsService: IncidentsService) { }

    @Post('chantiers/:id/incidents')
    @Roles(Role.ADMIN, Role.CONDUCTEUR, Role.CHEF_CHANTIER)
    create(
        @Param('id', ParseObjectIdPipe) id: string,
        @Body() dto: CreateIncidentDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.incidentsService.create(id, dto, req.user!);
    }

    @Get('chantiers/:id/incidents')
    findByChantier(
        @Param('id', ParseObjectIdPipe) id: string,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.incidentsService.findByChantier(id, req.user!);
    }

    @Patch('incidents/:id/cloturer')
    @Roles(Role.ADMIN, Role.CONDUCTEUR)
    close(
        @Param('id', ParseObjectIdPipe) id: string,
        @Body() dto: CloseIncidentDto,
        @Req() req: AuthenticatedRequest,
    ) {
        return this.incidentsService.close(id, dto, req.user!);
    }
}