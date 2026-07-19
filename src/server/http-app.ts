import cors from 'cors';
import express, { type Express } from 'express';

import { env } from '../config';

export const createHttpApp = (): Express => {
  const app = express();

  app.use(
    cors({
      origin: env.clientOrigin
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/health', (_request, response) => {
    response.status(200).json({
      success: true,
      message: 'Server is running'
    });
  });

  return app;
};
