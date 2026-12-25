import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { Chantier, ChantierSchema } from './chantier.schema.js';
import { ChantiersController } from './chantiers.controller.js';
import { ChantiersService } from './chantiers.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Chantier.name, schema: ChantierSchema },
    ]),
    AuthModule,
  ],
  controllers: [ChantiersController],
  providers: [ChantiersService],
  exports: [MongooseModule, ChantiersService],
})
export class ChantiersModule {}