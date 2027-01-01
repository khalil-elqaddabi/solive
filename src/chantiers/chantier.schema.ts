import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { StatutChantier } from '../common/enums/index.js';

export type ChantierDocument = HydratedDocument<Chantier>;

@Schema({ timestamps: true })
export class Chantier {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: true, trim: true })
  address: string;

  @Prop({
    type: String,
    required: true,
    enum: StatutChantier,
    default: StatutChantier.PLANIFIE,
  })
  status: StatutChantier;

  @Prop({ required: true })
  startDate: Date;

  @Prop({ required: true })
  endDate: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  conducteur: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  chef: Types.ObjectId;
}

export const ChantierSchema = SchemaFactory.createForClass(Chantier);