import mongoose from 'mongoose';
import { config } from './config.js';

export const connectDatabase = () =>
  mongoose.connect(config.databaseUrl, { serverSelectionTimeoutMS: 10_000 });

export const disconnectDatabase = () => mongoose.disconnect();
