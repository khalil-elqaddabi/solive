import { jest } from '@jest/globals';
import { Model } from 'mongoose';
import { ChantiersService } from '../chantiers/chantiers.service.js';
import { Role } from '../common/enums/index.js';
import { LotDocument } from './lot.schema.js';
import { LotsService } from './lots.service.js';

const user = { sub: 'chef-id', email: 'chef@solive.ma', role: Role.CHEF_CHANTIER };

function serviceWithLots(progresses: number[]): LotsService {
  const lotModel = {
    find: jest.fn().mockReturnValue({
      sort: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue(progresses.map((progress) => ({ progress }))),
      }),
    }),
  };
  const chantiersService = { findOne: jest.fn().mockResolvedValue({}) };
  return new LotsService(
    lotModel as unknown as Model<LotDocument>,
    chantiersService as unknown as ChantiersService,
  );
}

describe('LotsService global progress', () => {
  it('averages lot progress (100, 50, 0 -> 50)', async () => {
    const result = await serviceWithLots([100, 50, 0]).findByChantier('chantier-id', user);
    expect(result.globalProgress).toBe(50);
    expect(result.items).toHaveLength(3);
  });

  it('rounds the average (80, 100, 0 -> 60)', async () => {
    const result = await serviceWithLots([80, 100, 0]).findByChantier('chantier-id', user);
    expect(result.globalProgress).toBe(60);
  });

  it('returns 0 when the chantier has no lots', async () => {
    const result = await serviceWithLots([]).findByChantier('chantier-id', user);
    expect(result.globalProgress).toBe(0);
  });
});
