import { type Server as HttpServer } from 'node:http';

import { expressMiddleware } from '@as-integrations/express5';
import { ApolloServer } from '@apollo/server';
import { ApolloServerPluginDrainHttpServer } from '@apollo/server/plugin/drainHttpServer';
import { type Express } from 'express';
import { type GraphQLFormattedError } from 'graphql';

import { AppError } from '../common/exception';
import { env } from '../config';
import { graphqlResolvers, graphqlTypeDefs } from '../modules/graphql';

const toGraphqlError = (
  formattedError: GraphQLFormattedError,
  error: unknown
): GraphQLFormattedError => {
  const originalError =
    error && typeof error === 'object' && 'originalError' in error
      ? (error as { originalError?: unknown }).originalError
      : undefined;

  if (originalError instanceof AppError) {
    return {
      message: originalError.message,
      extensions: {
        code: originalError.code,
        statusCode: originalError.statusCode
      }
    };
  }

  return formattedError;
};

export const mountGraphqlServer = async (
  app: Express,
  httpServer: HttpServer
): Promise<void> => {
  const server = new ApolloServer({
    typeDefs: graphqlTypeDefs,
    resolvers: graphqlResolvers,
    plugins: [ApolloServerPluginDrainHttpServer({ httpServer })],
    formatError: toGraphqlError
  });

  await server.start();

  app.use(env.graphqlPath, expressMiddleware(server));
};
