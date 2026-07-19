import http from 'node:http';

import { openDatabaseConnection } from './database';
import { env } from './config';
import { errorHandlerMiddleware, notFoundMiddleware } from './middleware';
import { attachRealtimeServer, createHttpApp, mountGraphqlServer } from './server';

const formatListenError = (error: Error): Error => {
  const listenError = error as NodeJS.ErrnoException;

  if (listenError.code === 'EADDRINUSE') {
    return new Error(
      `Port ${env.port} is already in use. Stop the existing server or change PORT in your env file.`
    );
  }

  return error;
};

const listen = (httpServer: http.Server): Promise<void> =>
  new Promise((resolve, reject) => {
    const handleListenError = (error: Error): void => {
      reject(formatListenError(error));
    };

    httpServer.once('error', handleListenError);
    httpServer.listen(env.port, () => {
      httpServer.off('error', handleListenError);
      console.log(`Server is running on port ${env.port}`);
      resolve();
    });
  });

export const bootstrapApplication = async (): Promise<void> => {
  await openDatabaseConnection();

  const app = createHttpApp();
  const httpServer = http.createServer(app);

  await mountGraphqlServer(app, httpServer);

  app.use(notFoundMiddleware);
  app.use(errorHandlerMiddleware);

  attachRealtimeServer(httpServer);

  await listen(httpServer);
};
