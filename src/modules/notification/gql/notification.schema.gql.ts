export const notificationTypeDefs = /* GraphQL */ `
  type NotificationDelivery {
    successCount: Int!
    failureCount: Int!
    skipped: Boolean!
  }

  type Notification {
    id: ID!
    title: String!
    body: String!
    data: JSON
    audience: String!
    recipientId: ID
    createdBy: ID!
    readBy: [ID!]!
    delivery: NotificationDelivery
    createdAt: String
    updatedAt: String
  }

  input CreateNotificationInput {
    title: String!
    body: String!
    data: JSON
    recipientId: ID
  }

  input UpdateNotificationInput {
    title: String
    body: String
    data: JSON
    recipientId: ID
  }

  extend type Query {
    notifications: [Notification!]!
    notification(id: ID!): Notification!
  }

  extend type Mutation {
    createNotification(input: CreateNotificationInput!): Notification!
    updateNotification(notificationId: ID!, input: UpdateNotificationInput!): Notification!
    markNotificationAsRead(notificationId: ID!): MessagePayload!
    deleteNotification(notificationId: ID!): MessagePayload!
    hardDeleteNotification(notificationId: ID!): MessagePayload!
  }
`;
