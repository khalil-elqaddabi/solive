import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { EtatNonConformite, Gravite } from '../common/enums/index.js';

export type IncidentDocument = HydratedDocument<Incident>;

@Schema({ timestamps: true })
export class Incident {
    @Prop({ required: true, trim: true })
    title: string;

    @Prop({ required: true, trim: true })
    description: string;

    @Prop({ type: String, required: true, enum: Object.values(Gravite) })
    severity: Gravite;

    @Prop({
        type: String,
        required: true,
        enum: Object.values(EtatNonConformite),
        default: EtatNonConformite.OUVERTE,
    })
    status: EtatNonConformite;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Chantier', required: true })
    chantier: Types.ObjectId;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
    declaredBy: Types.ObjectId;

    @Prop({ trim: true })
    closingComment?: string;

    @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
    closedBy?: Types.ObjectId;
}

export const IncidentSchema = SchemaFactory.createForClass(Incident);