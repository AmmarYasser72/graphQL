export const userTypeDefs = /* GraphQL */ `
  type User {
    id: ID!
    userName: String!
    email: String!
    createdAt: String!
    updatedAt: String!
  }

  extend type Query {
    users: [User!]!
  }
`;
