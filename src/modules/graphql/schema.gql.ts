import { mergeTypeDefs } from "@graphql-tools/merge";

import { authTypeDefs } from "../auth/gql";
import { commentTypeDefs } from "../comment/gql";
import { notificationTypeDefs } from "../notification/gql";
import { postTypeDefs } from "../post/gql";
import { storyTypeDefs } from "../story/gql";
import { userTypeDefs } from "../user/gql";

const rootTypeDefs = /* GraphQL */ `
  scalar JSON

  type MessagePayload {
    message: String!
  }

  type Attachment {
    id: ID!
    url: String!
  }

  input AttachmentInput {
    url: String!
  }

  type Reaction {
    userId: ID!
    reaction: String!
  }

  type Query {
    health: String!
  }

  type Mutation {
    _empty: String
  }
`;

const featureTypeDefs = [authTypeDefs, userTypeDefs, postTypeDefs, commentTypeDefs, storyTypeDefs, notificationTypeDefs];

export const graphqlTypeDefs = mergeTypeDefs([rootTypeDefs, ...featureTypeDefs]);
