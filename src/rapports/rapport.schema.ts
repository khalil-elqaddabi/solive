import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type RapportDocument = HydratedDocument<Rapport>;

@Schema({ timestamps: true })
export class Rapport {
  @Prop({ required: true })
  date: Date;

  @Prop({ required: true, trim: true })
  weather: string;

  @Prop({ required: true, min: 0 })
  workforce: number;

  @Prop({ required: true, trim: true })
  comment: string;

  @Prop({ required: true, min: 0, max: 100 })
  progress: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Chantier',
    required: true,
  })
  chantier: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  author: Types.ObjectId;
}

export const RapportSchema = SchemaFactory.createForClass(Rapport);
