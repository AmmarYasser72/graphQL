export const userTypeDefs = /* GraphQL */ `
  type User {
    id: ID!
    firstName: String!
    lastName: String
    username: String
    email: String!
    age: Int
    gender: Int
    bio: String
    profilePicture: String
    coverPicture: String
    role: Int!
    provider: Int!
    confirmed: Boolean!
    friends: [ID!]!
    blocked: [ID!]!
    createdAt: String
    updatedAt: String
  }

  input UpdateProfileInput {
    username: String
    age: Int
    gender: Int
    bio: String
    profilePicture: String
    coverPicture: String
  }

  extend type Query {
    me: User!
    users: [User!]!
    user(id: ID!): User!
  }

  extend type Mutation {
    updateProfile(input: UpdateProfileInput!): User!
    deleteProfile: MessagePayload!
    hardDeleteUser(userId: ID!): MessagePayload!
    addFcmToken(token: String!): MessagePayload!
    removeFcmToken(token: String!): MessagePayload!
    sendFriendRequest(friendId: ID!): MessagePayload!
    acceptFriendRequest(requestId: ID!): MessagePayload!
    rejectFriendRequest(requestId: ID!): MessagePayload!
    removeFriend(friendId: ID!): MessagePayload!
    blockUser(blockedId: ID!): MessagePayload!
    unblockUser(blockedId: ID!): MessagePayload!
  }
`;
