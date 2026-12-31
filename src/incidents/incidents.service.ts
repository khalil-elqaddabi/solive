import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ChantiersService } from '../chantiers/chantiers.service.js';
import { EtatNonConformite } from '../common/enums/index.js';
import type { JwtPayload } from '../common/interfaces/index.js';
import { CreateIncidentDto } from './dto/create-incident.dto.js';
import { CloseIncidentDto } from './dto/close-incident.dto.js';
import { Incident, IncidentDocument } from './incident.schema.js';

@Injectable()
export class IncidentsService {
    constructor(
        @InjectModel(Incident.name)
        private readonly incidentModel: Model<IncidentDocument>,
        private readonly chantiersService: ChantiersService,
    ) { }

    async create(chantierId: string, dto: CreateIncidentDto, user: JwtPayload) {
        await this.chantiersService.findOne(chantierId, user);
        return new this.incidentModel({
            ...dto,
            chantier: chantierId,
            declaredBy: user.sub,
        }).save();
    }

    async findByChantier(chantierId: string, user: JwtPayload) {
        await this.chantiersService.findOne(chantierId, user);
        return this.incidentModel
            .find({ chantier: chantierId })
            .sort({ createdAt: -1 })
            .exec();
    }

    async close(id: string, dto: CloseIncidentDto, user: JwtPayload) {
        if (!Types.ObjectId.isValid(id)) {
            throw new NotFoundException('Incident not found');
        }
        const incident = await this.incidentModel.findById(id).exec();
        if (!incident) {
            throw new NotFoundException('Incident not found');
        }
        if (incident.status === EtatNonConformite.CLOTUREE) {
            throw new BadRequestException('Incident already closed');
        }
        incident.status = EtatNonConformite.CLOTUREE;
        incident.closingComment = dto.closingComment;
        incident.closedBy = new Types.ObjectId(user.sub);
        return incident.save();
    }
}