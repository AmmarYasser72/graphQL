import cors from "cors";
import express, { type Application } from "express";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";

import { devConfig } from "../config/dev.config";
import { buildGraphqlContext, formatGraphqlError, graphqlResolvers, graphqlTypeDefs, type GraphqlContext } from "../modules/graphql";

export const mountGraphqlServer = async (app: Application): Promise<void> => {
    const server = new ApolloServer<GraphqlContext>({
        typeDefs: graphqlTypeDefs,
        resolvers: graphqlResolvers as any,
        formatError: formatGraphqlError,
    });

    await server.start();

    app.use(
        devConfig.GRAPHQL_PATH || "/graphql",
        cors({ origin: "*" }),
        express.json(),
        expressMiddleware(server, {
            context: buildGraphqlContext,
        }),
    );
};
