import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Role } from '../common/enums/index.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import { CreateRapportDto } from './dto/create-rapport.dto.js';
import { RapportsService } from './rapports.service.js';

@ApiTags('Rapports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class RapportsController {
  constructor(private readonly rapportsService: RapportsService) {}

  @ApiOperation({
    summary:
      'Add a daily rapport to a chantier (conducteur/admin/assigned chef)',
  })
  @Roles(Role.ADMIN, Role.CONDUCTEUR, Role.CHEF_CHANTIER)
  @Post('chantiers/:id/rapports')
  create(
    @Param('id', ParseObjectIdPipe) chantierId: string,
    @Body() dto: CreateRapportDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.rapportsService.create(chantierId, dto, req.user!);
  }

  @ApiOperation({ summary: 'List daily rapports of a chantier' })
  @Get('chantiers/:id/rapports')
  findByChantier(
    @Param('id', ParseObjectIdPipe) chantierId: string,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.rapportsService.findByChantier(chantierId, req.user!);
  }
}
