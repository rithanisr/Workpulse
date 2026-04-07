"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_tag_1 = __importDefault(require("graphql-tag"));
const attendanceTypeDefs = (0, graphql_tag_1.default) `
  type AttendanceRecord {
    id: ID!
    userId: User!
    date: String!
    checkIn: String
    checkOut: String
    createdAt: String!
    updatedAt: String!
  }

  extend type Query {
    myAttendance: [AttendanceRecord!]!
    teamAttendance: [AttendanceRecord!]!
  }

  extend type Mutation {
    checkIn: AttendanceRecord!
    checkOut: AttendanceRecord!
  }
`;
exports.default = attendanceTypeDefs;
