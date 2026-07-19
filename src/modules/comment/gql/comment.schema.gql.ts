export const commentTypeDefs = /* GraphQL */ `
  type Comment {
    id: ID!
    postId: ID!
    userId: ID!
    user: User
    parentId: ID
    content: String
    attachments: [Attachment!]!
    reactions: [Reaction!]!
    replies: [Comment!]!
    createdAt: String
    updatedAt: String
  }

  input CreateCommentInput {
    content: String
    attachments: [AttachmentInput!]
  }

  input UpdateCommentInput {
    content: String
    attachments: [AttachmentInput!]
  }

  extend type Query {
    comments(postId: ID!): [Comment!]!
    comment(id: ID!): Comment!
  }

  extend type Mutation {
    createComment(postId: ID!, parentId: ID, input: CreateCommentInput!): Comment!
    toggleCommentReaction(commentId: ID!, reaction: String!): MessagePayload!
    updateComment(commentId: ID!, input: UpdateCommentInput!): MessagePayload!
    deleteComment(commentId: ID!): MessagePayload!
    hardDeleteComment(commentId: ID!): MessagePayload!
  }
`;
