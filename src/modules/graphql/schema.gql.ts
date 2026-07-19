import { mergeTypeDefs } from '@graphql-tools/merge';

import { authTypeDefs } from '../auth/gql';
import { postTypeDefs } from '../post/gql';
import { userTypeDefs } from '../user/gql';

const rootTypeDefs = /* GraphQL */ `
  type Query {
    health: String!
  }

  type Mutation {
    _empty: String
  }
`;

const featureTypeDefs = [authTypeDefs, userTypeDefs, postTypeDefs];

export const graphqlTypeDefs = mergeTypeDefs([rootTypeDefs, ...featureTypeDefs]);
