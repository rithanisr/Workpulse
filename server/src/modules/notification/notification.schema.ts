import gql from 'graphql-tag';

const notificationTypeDefs = gql`
  type Notification {
    id: ID!
    userId: User!
    title: String!
    message: String!
    type: String!
    actionUrl: String
    isRead: Boolean!
    createdAt: String!
  }

  extend type Query {
    myNotifications: [Notification!]!
    unreadNotificationCount: Int!
  }

  extend type Mutation {
    markNotificationRead(notificationId: ID!): Boolean!
    markAllNotificationsRead: Boolean!
  }
`;

export default notificationTypeDefs;
