import { authResolvers } from '../auth/gql';
import { postResolvers } from '../post/gql';
import { userResolvers } from '../user/gql';

type ResolverGroup = Record<string, unknown>;
type ResolverMap = Record<string, ResolverGroup>;

const mergeResolverMaps = (resolverMaps: ResolverMap[]): ResolverMap =>
  resolverMaps.reduce<ResolverMap>((mergedResolvers, resolverMap) => {
    for (const [typeName, fieldResolvers] of Object.entries(resolverMap)) {
      mergedResolvers[typeName] = {
        ...(mergedResolvers[typeName] ?? {}),
        ...fieldResolvers
      };
    }

    return mergedResolvers;
  }, {});

const rootResolvers = {
  Query: {
    health: () => 'GraphQL API is running'
  },
  Mutation: {}
};

export const graphqlResolvers = mergeResolverMaps([
  rootResolvers,
  authResolvers,
  userResolvers,
  postResolvers
]);
