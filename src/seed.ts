import mongoose from 'mongoose';
import { hash } from 'bcryptjs';
import { UserSchema } from './users/schemas/user.schema.js';
import { ChantierSchema } from './chantiers/chantier.schema.js';
import { LotSchema } from './lots/lot.schema.js';
import { RapportSchema } from './rapports/rapport.schema.js';
import { IncidentSchema } from './incidents/incident.schema.js';
import { Role } from './common/enums/role.enum.js';
import { StatutChantier } from './common/enums/statut-chantier.enum.js';
import { Gravite } from './common/enums/gravite.enum.js';
import { EtatNonConformite } from './common/enums/etat-non-conformite.enum.js';

/**
 * Seed de démonstration (idempotent : vide les collections puis réinsère).
 * Comptes démo (mot de passe : Solive123!) :
 *   admin@solive.ma / conducteur@solive.ma / chef@solive.ma
 */
async function seed(): Promise<void> {
  const uri = process.env.MONGO_URI ?? 'mongodb://localhost:27017/solive';
  await mongoose.connect(uri);
  console.log(`Connected to MongoDB: ${mongoose.connection.name}`);

  const UserModel = mongoose.model('User', UserSchema);
  const ChantierModel = mongoose.model('Chantier', ChantierSchema);
  const LotModel = mongoose.model('Lot', LotSchema);
  const RapportModel = mongoose.model('Rapport', RapportSchema);
  const IncidentModel = mongoose.model('Incident', IncidentSchema);

  await Promise.all([
    UserModel.deleteMany({}),
    ChantierModel.deleteMany({}),
    LotModel.deleteMany({}),
    RapportModel.deleteMany({}),
    IncidentModel.deleteMany({}),
  ]);

  const password = await hash('Solive123!', 10);
  const [, conducteur, chef] = await UserModel.insertMany([
    { name: 'Admin Solive', email: 'admin@solive.ma', password, role: Role.ADMIN },
    { name: 'Conducteur Solive', email: 'conducteur@solive.ma', password, role: Role.CONDUCTEUR },
    { name: 'Chef Solive', email: 'chef@solive.ma', password, role: Role.CHEF_CHANTIER },
  ]);
  console.log('Seeded 3 users');

  const chantier = await ChantierModel.create({
    name: 'Résidence Les Orangers',
    description: 'Construction R+4, 24 logements',
    address: 'Quartier Guéliz, Marrakech',
    status: StatutChantier.EN_COURS,
    startDate: new Date('2026-11-01'),
    endDate: new Date('2027-06-30'),
    conducteur: conducteur._id,
    chef: chef._id,
  });

  await LotModel.insertMany([
    { name: 'Terrassement', description: 'Fouilles et fondations', budget: 300000, progress: 100, chantier: chantier._id },
    { name: 'Gros œuvre', description: 'Structure béton armé R+4', budget: 850000, progress: 80, chantier: chantier._id },
    { name: 'Électricité', description: 'Installation électrique complète', budget: 200000, progress: 0, chantier: chantier._id },
  ]);
  console.log('Seeded 1 chantier + 3 lots (avancement global : 60%)');

  await RapportModel.create({
    date: new Date('2026-12-31'),
    weather: 'Ensoleillé',
    workforce: 12,
    comment: 'Coulage de la dalle du 3e étage terminé',
    progress: 60,
    chantier: chantier._id,
    author: chef._id,
  });

  await IncidentModel.create({
    title: 'Mur non conforme',
    description: 'Le mur du RDC penche de 3 cm',
    severity: Gravite.CRITIQUE,
    status: EtatNonConformite.OUVERTE,
    chantier: chantier._id,
    declaredBy: chef._id,
  });
  console.log('Seeded 1 rapport + 1 incident');

  await mongoose.disconnect();
}

seed().catch((error: unknown) => {
  console.error('seed failed:', error);
  process.exit(1);
});
