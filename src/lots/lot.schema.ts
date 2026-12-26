import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type LotDocument = HydratedDocument<Lot>;

@Schema({ timestamps: true })
export class Lot {
    @Prop({ required: true, trim: true })
    name: string;

    @Prop({ required: true, trim: true })
    description: string;

    @Prop({ required: true, min: 0 })
    budget: number;

    @Prop({ default: 0, min: 0, max: 100 })
    progress: number;

    @Prop({
        type: MongooseSchema.Types.ObjectId,
        ref: 'Chantier',
        required: true,
    })
    chantier: Types.ObjectId;
}

export const LotSchema = SchemaFactory.createForClass(Lot);