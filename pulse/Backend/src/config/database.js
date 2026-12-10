import mongoose from 'mongoose';
import dns from 'dns';

// Ensure DNS can resolve MongoDB Atlas SRV records reliably on Windows environments
if (process.platform === 'win32') {
  try {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  } catch {
    // Fall back to system default DNS if setServers is unsupported
  }
}

let cachedConnectionPromise = null;

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedConnectionPromise) {
    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error('MONGODB_URI is not defined in environment variables');
    }

    cachedConnectionPromise = mongoose
      .connect(mongoURI, {
        bufferCommands: true,
        serverSelectionTimeoutMS: 10000,
      })
      .then((m) => {
        console.log('MongoDB connected successfully');
        return m.connection;
      })
      .catch((error) => {
        cachedConnectionPromise = null;
        console.error(`MongoDB connection failed: ${error.message}`);
        throw error;
      });
  }

  return cachedConnectionPromise;
};

export default connectDB;
