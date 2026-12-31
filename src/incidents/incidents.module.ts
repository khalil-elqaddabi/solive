import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { ChantiersModule } from '../chantiers/chantiers.module.js';
import { Incident, IncidentSchema } from './incident.schema.js';
import { IncidentsController } from './incidents.controller.js';
import { IncidentsService } from './incidents.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Incident.name, schema: IncidentSchema }]),
    AuthModule,
    ChantiersModule,
  ],
  controllers: [IncidentsController],
  providers: [IncidentsService],
  exports: [MongooseModule, IncidentsService],
})
export class IncidentsModule {}