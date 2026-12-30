import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { ChantiersModule } from '../chantiers/chantiers.module.js';
import { Rapport, RapportSchema } from './rapport.schema.js';
import { RapportsController } from './rapports.controller.js';
import { RapportsService } from './rapports.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Rapport.name, schema: RapportSchema }]),
    AuthModule,
    ChantiersModule,
  ],
  controllers: [RapportsController],
  providers: [RapportsService],
  exports: [MongooseModule, RapportsService],
})
export class RapportsModule {}
