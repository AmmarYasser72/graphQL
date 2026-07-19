import mongoose from 'mongoose';

import { env } from '../config';

export const openDatabaseConnection = async (): Promise<typeof mongoose> =>
  mongoose.connect(env.mongoUri);
