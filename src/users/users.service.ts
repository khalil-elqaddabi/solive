import { Injectable} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role } from '../common/enums/role.enum.js';
import { User, UserDocument} from './schemas/user.schema.js';
import { hash } from 'bcryptjs';



@Injectable()
export class UsersService {
    constructor( 
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>
    ){}

    async create(userData: {name:string; email: string; password: string; role: Role }): Promise<UserDocument> {
        const hashed = await hash(userData.password, 10)
        const created = new this.userModel({ ...userData, password: hashed });
        return created.save();
    }

    async findByEmail(email:string): Promise<UserDocument| null> {
    return this.userModel.findOne({email}).select(`+password`).exec()
    }


    async findById(id:string): Promise<UserDocument| null> {
        return this.userModel.findById(id).exec()
    }
}
