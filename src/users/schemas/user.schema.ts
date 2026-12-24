import {Prop, Schema, SchemaFactory} from '@nestjs/mongoose'
import {HydratedDocument} from "mongoose"
import {Role} from "../../common/enums/index.js"



export type UserDocument = HydratedDocument<User>


@Schema({timestamps:true})
export class User {
    @Prop({required:true, trim:true})
    name: string

    @Prop({required:true, trim:true, unique:true, lowercase:true, index: true})
    email: string

    @Prop({required:true, select: false})
    password:string

    @Prop({type:String, enum:Role, required: true })
    role:  Role

    @Prop({default: true})
    active : boolean
}

export const UserSchema =  SchemaFactory.createForClass(User)