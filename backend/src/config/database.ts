import mongoose from 'mongoose';

const connectDB = async (): Promise<void> => {
  const mongoURI = process.env.MONGODB_URI?.trim();

  if (!mongoURI) {
    throw new Error('MongoDB connection string is missing. Set MONGODB_URI in the backend .env file.');
  }

  if (/<[^>]+>/.test(mongoURI)) {
    throw new Error('MONGODB_URI contains an unfilled placeholder. Replace it with your actual MongoDB connection string.');
  }

  console.log('Connecting to MongoDB...');

  await mongoose.connect(mongoURI, {
    serverSelectionTimeoutMS: 10000
  });

  const database = mongoose.connection.db;
  if (!database) {
    throw new Error('MongoDB connection did not expose a database handle.');
  }

  const topology = await database.admin().command({ hello: 1 });
  if (typeof topology.setName !== 'string' && topology.msg !== 'isdbgrid') {
    throw new Error(
      'MongoDB must run as a replica set or sharded cluster to support booking transactions.'
    );
  }

  console.log('MongoDB connected successfully!');
};

export default connectDB;