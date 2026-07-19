export const authTypeDefs = /* GraphQL */ `
  input RegisterInput {
    userName: String!
    email: String!
    password: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  extend type Mutation {
    register(input: RegisterInput!): AuthPayload!
  }
`;
