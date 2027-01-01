import { jest } from '@jest/globals';
import { BadRequestException } from '@nestjs/common';
import { Model } from 'mongoose';
import { ChantiersService } from '../chantiers/chantiers.service.js';
import { Role, StatutChantier } from '../common/enums/index.js';
import { RapportDocument } from './rapport.schema.js';
import { RapportsService } from './rapports.service.js';

const chef = { sub: 'chef-id', email: 'chef@solive.ma', role: Role.CHEF_CHANTIER };
const dto = {
  date: '2026-12-31',
  weather: 'Ensoleillé',
  workforce: 12,
  comment: 'Gros œuvre terminé',
  progress: 60,
};

describe('RapportsService', () => {
  it('refuses a rapport on a TERMINE chantier', async () => {
    const chantiersService = {
      findOne: jest.fn().mockResolvedValue({ status: StatutChantier.TERMINE }),
    };
    const service = new RapportsService(
      jest.fn() as unknown as Model<RapportDocument>,
      chantiersService as unknown as ChantiersService,
    );
    await expect(service.create('chantier-id', dto, chef)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('saves a rapport with the author taken from the JWT', async () => {
    const saved = { ...dto, chantier: 'chantier-id', author: 'chef-id' };
    const rapportModel = jest.fn().mockImplementation(() => ({
      save: jest.fn().mockResolvedValue(saved),
    }));
    const chantiersService = {
      findOne: jest.fn().mockResolvedValue({ status: StatutChantier.EN_COURS }),
    };
    const service = new RapportsService(
      rapportModel as unknown as Model<RapportDocument>,
      chantiersService as unknown as ChantiersService,
    );
    const result = await service.create('chantier-id', dto, chef);
    expect(rapportModel).toHaveBeenCalledWith(
      expect.objectContaining({ chantier: 'chantier-id', author: 'chef-id' }),
    );
    expect(result).toEqual(saved);
  });
});
