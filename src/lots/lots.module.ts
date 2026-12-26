import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module.js';
import { ChantiersModule } from '../chantiers/chantiers.module.js';
import { Lot, LotSchema } from './lot.schema.js';
import { LotsController } from './lots.controller.js';
import { LotsService } from './lots.service.js';

@Module({
    imports: [
        MongooseModule.forFeature([{ name: Lot.name, schema: LotSchema }]),
        AuthModule,
        ChantiersModule,
    ],
    controllers: [LotsController],
    providers: [LotsService],
    exports: [MongooseModule, LotsService],
})
export class LotsModule { }