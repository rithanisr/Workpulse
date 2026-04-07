"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_tag_1 = __importDefault(require("graphql-tag"));
const leaveTypeDefs = (0, graphql_tag_1.default) `
  type LeaveRequest {
    id: ID!
    employeeId: User!
    leaveType: String!
    fromDate: String!
    toDate: String!
    reason: String!
    status: String!
    createdAt: String!
  }

  input LeaveInput {
    leaveType: String!
    fromDate: String!
    toDate: String!
    reason: String!
  }

  extend type Query {
    myLeaves: [LeaveRequest!]!
    allLeaves: [LeaveRequest!]!
  }

  extend type Mutation {
    requestLeave(input: LeaveInput!): LeaveRequest!
    approveLeave(leaveId: ID!): LeaveRequest!
    rejectLeave(leaveId: ID!): LeaveRequest!
  }
`;
exports.default = leaveTypeDefs;
