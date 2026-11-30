import mongoose from 'mongoose';

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/readinglist';

export async function connectDB(uri = process.env.MONGODB_URI || DEFAULT_URI) {
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });
  } catch (err) {
    console.error(`Failed to connect to MongoDB at ${uri}: ${err.message}`);
    process.exit(1);
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
