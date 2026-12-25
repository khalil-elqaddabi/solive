import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Role, StatutChantier } from '../common/enums/index.js';
import type { JwtPayload } from '../common/interfaces/index.js';
import { Chantier, ChantierDocument } from './chantier.schema.js';
import { CreateChantierDto } from './dto/create-chantier.dto.js';
import { UpdateChantierDto } from './dto/update-chantier.dto.js';

@Injectable()
export class ChantiersService {
    constructor(
        @InjectModel(Chantier.name)
        private readonly chantierModel: Model<ChantierDocument>,
    ) { }

    async create(
        dto: CreateChantierDto,
        conducteurId: string,
    ): Promise<ChantierDocument> {
        const created = new this.chantierModel({
            ...dto,
            conducteur: conducteurId,
        });
        return created.save();
    }

    async findAll(
        user: JwtPayload,
        page: number,
        limit: number,
        status?: StatutChantier,
    ) {
        const filter: Record<string, unknown> = {};

        if (user.role === Role.CHEF_CHANTIER) {
            filter.chef = user.sub;
        }
        if (status) {
            filter.status = status;
        }

        const [items, total] = await Promise.all([
            this.chantierModel
                .find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .exec(),
            this.chantierModel.countDocuments(filter).exec(),
        ]);

        return { items, total, page, limit };
    }

    async findOne(id: string, user: JwtPayload): Promise<ChantierDocument> {
        if (!Types.ObjectId.isValid(id)) {
            throw new NotFoundException('Chantier not found');
        }

        const chantier = await this.chantierModel.findById(id).exec();
        if (!chantier) {
            throw new NotFoundException('Chantier not found');
        }

        if (
            user.role === Role.CHEF_CHANTIER &&
            chantier.chef.toString() !== user.sub
        ) {
            throw new ForbiddenException('You are not assigned to this chantier');
        }

        return chantier;
    }

    async update(
        id: string,
        dto: UpdateChantierDto,
    ): Promise<ChantierDocument> {
        if (!Types.ObjectId.isValid(id)) {
            throw new NotFoundException('Chantier not found');
        }

        const updated = await this.chantierModel
            .findByIdAndUpdate(id, dto, { new: true })
            .exec();
        if (!updated) {
            throw new NotFoundException('Chantier not found');
        }
        return updated;
    }
}