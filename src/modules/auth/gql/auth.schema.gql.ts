export const authTypeDefs = /* GraphQL */ `
  input RegisterInput {
    username: String
    userName: String
    email: String!
    password: String!
    confirmPassword: String
    age: Int
    gender: Int
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input ConfirmEmailInput {
    email: String!
    otp: String!
  }

  type AuthPayload {
    accessToken: String!
    token: String!
    user: User!
  }

  extend type Mutation {
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!
    confirmEmail(input: ConfirmEmailInput!): MessagePayload!
  }
`;
