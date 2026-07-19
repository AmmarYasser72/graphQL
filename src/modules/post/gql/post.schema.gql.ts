export const postTypeDefs = /* GraphQL */ `
  type DashboardTotals {
    users: Int!
    posts: Int!
    comments: Int!
  }

  type Dashboard {
    totals: DashboardTotals!
    latestPosts: [Post!]!
  }

  type Post {
    id: ID!
    userId: ID!
    user: User
    content: String
    attachments: [Attachment!]!
    reactions: [Reaction!]!
    comments: [Comment!]!
    createdAt: String
    updatedAt: String
  }

  input CreatePostInput {
    content: String
    attachments: [AttachmentInput!]
  }

  input UpdatePostInput {
    content: String
    attachments: [AttachmentInput!]
  }

  extend type Query {
    posts: [Post!]!
    post(id: ID!): Post!
    newsFeed: [Post!]!
    profilePosts(userId: ID!): [Post!]!
    dashboard: Dashboard!
  }

  extend type Mutation {
    createPost(input: CreatePostInput!): Post!
    togglePostReaction(postId: ID!, reaction: String!): MessagePayload!
    updatePost(postId: ID!, input: UpdatePostInput!): MessagePayload!
    deletePost(postId: ID!): MessagePayload!
    hardDeletePost(postId: ID!): MessagePayload!
  }
`;
