import mongoose from "mongoose";
import { hash } from 'bcryptjs';
import { UserSchema } from './users/schemas/user.schema.js';
import { Role } from './common/enums/role.enum.js';

async function seed(): Promise<void> {
    const uri = process.env.MONGO_URI ?? "mongodb://localhost:27017/solive"
    await mongoose.connect(uri)
    console.log(`Connected to MongoDB:${mongoose.connection.name}`)
    const UserModel = mongoose.model('User', UserSchema);
    await UserModel.deleteMany({});
    const password = await hash('Solive123!', 10);
    await UserModel.insertMany([
        { name: 'Admin Solive', email: 'admin@solive.ma', password, role: Role.ADMIN },
        { name: 'Conducteur Solive', email: 'conducteur@solive.ma', password, role: Role.CONDUCTEUR },
        { name: 'Chef Solive', email: 'chef@solive.ma', password, role: Role.CHEF_CHANTIER },
    ]);
    console.log('Seeded 3 users');
    await mongoose.disconnect()

}
seed().catch((error: unknown) => {
    console.log(`seed failed:`, error)
    process.exit(1)
})