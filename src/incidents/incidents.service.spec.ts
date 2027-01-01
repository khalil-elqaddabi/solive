import { jest } from '@jest/globals';
import { BadRequestException } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { ChantiersService } from '../chantiers/chantiers.service.js';
import { EtatNonConformite, Role } from '../common/enums/index.js';
import { IncidentDocument } from './incident.schema.js';
import { IncidentsService } from './incidents.service.js';

const conducteur = {
  sub: new Types.ObjectId().toString(),
  email: 'conducteur@solive.ma',
  role: Role.CONDUCTEUR,
};

function serviceWithIncident(status: EtatNonConformite) {
  const incident = {
    status,
    closingComment: undefined as string | undefined,
    closedBy: undefined as Types.ObjectId | undefined,
    save: jest.fn().mockImplementation(function (this: unknown) {
      return Promise.resolve(this);
    }),
  };
  const incidentModel = {
    findById: jest.fn().mockReturnValue({
      exec: jest.fn().mockResolvedValue(incident),
    }),
  };
  const service = new IncidentsService(
    incidentModel as unknown as Model<IncidentDocument>,
    {} as ChantiersService,
  );
  return { service, incident };
}

describe('IncidentsService close rule', () => {
  it('closes an open incident with comment and closedBy', async () => {
    const { service, incident } = serviceWithIncident(EtatNonConformite.OUVERTE);
    const id = new Types.ObjectId().toString();
    await service.close(id, { closingComment: 'Mur refait' }, conducteur);
    expect(incident.status).toBe(EtatNonConformite.CLOTUREE);
    expect(incident.closingComment).toBe('Mur refait');
    expect(incident.closedBy?.toString()).toBe(conducteur.sub);
  });

  it('refuses to close an already closed incident', async () => {
    const { service } = serviceWithIncident(EtatNonConformite.CLOTUREE);
    const id = new Types.ObjectId().toString();
    await expect(
      service.close(id, { closingComment: 'Encore' }, conducteur),
    ).rejects.toThrow(BadRequestException);
  });
});
