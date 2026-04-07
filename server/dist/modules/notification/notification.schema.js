"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_tag_1 = __importDefault(require("graphql-tag"));
const notificationTypeDefs = (0, graphql_tag_1.default) `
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
exports.default = notificationTypeDefs;
