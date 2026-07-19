import chalk from 'chalk';
import mongoose from 'mongoose';
import { devConfig } from '../config/dev.config';

export const connectDB = async () => {
    if (!devConfig.MONGO_URI) throw new Error("MONGO_URI is required");

    try {
        await mongoose.connect(devConfig.MONGO_URI);
        console.log(chalk.bold.green('Connected to Database successfully'));
    } catch (err: any) {
        console.log(chalk.bold.red('Error connecting to Database'));
        console.log(chalk.red(err.message));
        throw err;
    }
};
