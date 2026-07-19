export const storyTypeDefs = /* GraphQL */ `
  type Story {
    id: ID!
    userId: ID!
    user: User
    content: String
    attachments: [Attachment!]!
    viewers: [ID!]!
    expiresAt: String!
    createdAt: String
    updatedAt: String
  }

  input CreateStoryInput {
    content: String
    attachments: [AttachmentInput!]
  }

  extend type Query {
    storyFeed: [Story!]!
    profileStories(userId: ID!): [Story!]!
    story(id: ID!): Story!
  }

  extend type Mutation {
    createStory(input: CreateStoryInput!): Story!
    viewStory(storyId: ID!): MessagePayload!
    deleteStory(storyId: ID!): MessagePayload!
    hardDeleteStory(storyId: ID!): MessagePayload!
  }
`;
