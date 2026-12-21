import mongoose from "mongoose";

async function seed(): Promise<void> {
    const uri = process.env.MONGO_URI ?? "mongodb://localhost:27017/solive"
    await mongoose.connect(uri)
    console.log(`Connected to MongoDB:${mongoose.connection.name}`)
    // todo j3
    await mongoose.disconnect()
    
}
seed().catch((error:unknown) => {
    console.log(`seed failed:`, error)
    process.exit(1)
})