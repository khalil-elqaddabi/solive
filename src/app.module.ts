import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import {ConfigModule, ConfigService} from '@nestjs/config'
import {MongooseModule} from '@nestjs/mongoose'
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { ChantiersModule } from './chantiers/chantiers.module.js';
import { LotsModule } from './lots/lots.module.js';
import { RapportsModule } from './rapports/rapports.module.js';
import { IncidentsModule } from './incidents/incidents.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal : true
    }),

    MongooseModule.forRootAsync({
      imports:[ConfigModule],
      useFactory: (configService:ConfigService)=> ({
        uri:configService.get<string>("MONGO_URI"),
      }),
      inject: [ConfigService]
    }),

    AuthModule,

    UsersModule,

    ChantiersModule,

    LotsModule,

    RapportsModule,

    IncidentsModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
