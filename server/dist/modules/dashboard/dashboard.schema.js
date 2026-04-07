"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_tag_1 = __importDefault(require("graphql-tag"));
const dashboardTypeDefs = (0, graphql_tag_1.default) `
  type DepartmentCount {
    department: String
    count: Int
  }

  type DashboardStats {
    totalUsers: Int
    totalEmployees: Int
    totalHR: Int
    activeEmployees: Int
    inactiveEmployees: Int
    departmentCounts: [DepartmentCount]
  }

  extend type Query {
    getDashboardStats: DashboardStats
  }
`;
exports.default = dashboardTypeDefs;
