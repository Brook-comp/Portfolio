import mongoose from 'mongoose';

let _connectionAttempted = false;

export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.log('[db] MONGO_URI not set — running without MongoDB (JSON fallback active)');
    return;
  }
  if (_connectionAttempted) return;
  _connectionAttempted = true;
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('[db] Connected to MongoDB Atlas');
  } catch (err) {
    console.error('[db] MongoDB connection failed:', err.message);
    console.log('[db] Continuing without MongoDB (JSON fallback active)');
  }
  mongoose.connection.on('disconnected', () => console.warn('[db] MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('[db] MongoDB reconnected'));
}

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}
