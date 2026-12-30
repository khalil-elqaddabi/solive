import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ChantiersService } from '../chantiers/chantiers.service.js';
import { StatutChantier } from '../common/enums/index.js';
import type { JwtPayload } from '../common/interfaces/index.js';
import { CreateRapportDto } from './dto/create-rapport.dto.js';
import { Rapport, RapportDocument } from './rapport.schema.js';

@Injectable()
export class RapportsService {
  constructor(
    @InjectModel(Rapport.name)
    private readonly rapportModel: Model<RapportDocument>,
    private readonly chantiersService: ChantiersService,
  ) {}

  async create(
    chantierId: string,
    dto: CreateRapportDto,
    user: JwtPayload,
  ): Promise<RapportDocument> {
    const chantier = await this.chantiersService.findOne(chantierId, user);

    if (chantier.status === StatutChantier.TERMINE) {
      throw new BadRequestException(
        'Cannot add a rapport to a TERMINE chantier',
      );
    }

    return new this.rapportModel({
      ...dto,
      chantier: chantierId,
      author: user.sub,
    }).save();
  }

  async findByChantier(
    chantierId: string,
    user: JwtPayload,
  ): Promise<RapportDocument[]> {
    await this.chantiersService.findOne(chantierId, user);

    return this.rapportModel
      .find({ chantier: chantierId })
      .sort({ date: -1, createdAt: -1 })
      .exec();
  }
}
