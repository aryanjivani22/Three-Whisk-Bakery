import mongoose from 'mongoose';

export default async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('MONGODB_URI is not set; starting without a database connection.');
    return null;
  }
  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  console.info(`MongoDB connected: ${connection.connection.host}`);
  return connection;
}
