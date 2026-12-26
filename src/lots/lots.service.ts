import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ChantiersService } from '../chantiers/chantiers.service.js';
import type { JwtPayload } from '../common/interfaces/index.js';
import { CreateLotDto } from './dto/create-lot.dto.js';
import { UpdateLotDto } from './dto/update-lot.dto.js';
import { Lot, LotDocument } from './lot.schema.js';

@Injectable()
export class LotsService {
  constructor(
    @InjectModel(Lot.name) private readonly lotModel: Model<LotDocument>,
    private readonly chantiersService: ChantiersService,
  ) {}

  async create(chantierId: string, dto: CreateLotDto, user: JwtPayload) {
    await this.chantiersService.findOne(chantierId, user);
    return new this.lotModel({ ...dto, chantier: chantierId }).save();
  }

  async findByChantier(chantierId: string, user: JwtPayload) {
    await this.chantiersService.findOne(chantierId, user);
    const items = await this.lotModel
      .find({ chantier: chantierId })
      .sort({ createdAt: 1 })
      .exec();
    return { items, globalProgress: this.averageProgress(items) };
  }

  async update(id: string, dto: UpdateLotDto) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Lot not found');
    }
    const lot = await this.lotModel
      .findByIdAndUpdate(id, dto, { new: true })
      .exec();
    if (!lot) {
      throw new NotFoundException('Lot not found');
    }
    return lot;
  }

  private averageProgress(lots: LotDocument[]): number {
    if (lots.length === 0) return 0;
    const total = lots.reduce((sum, lot) => sum + lot.progress, 0);
    return Math.round(total / lots.length);
  }
}