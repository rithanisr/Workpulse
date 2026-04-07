"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_tag_1 = __importDefault(require("graphql-tag"));
const performanceTypeDefs = (0, graphql_tag_1.default) `
  type PerformanceReview {
    id: ID!
    employeeId: User!
    reviewerId: User!
    department: String!
    designation: String!
    rating: Float!
    feedbackComments: String!
    reviewMonth: Int!
    reviewYear: Int!
    createdAt: String!
  }

  type MonthlyPerformancePoint {
    label: String!
    month: Int!
    year: Int!
    averageRating: Float!
    reviewCount: Int!
  }

  type DesignationPerformancePoint {
    designation: String!
    averageRating: Float!
    reviewCount: Int!
  }

  type EmployeeReviewDashboard {
    reviews: [PerformanceReview!]!
    monthlyTrend: [MonthlyPerformancePoint!]!
    designationBreakdown: [DesignationPerformancePoint!]!
  }

  type DepartmentPerformanceStat {
    department: String!
    averageRating: Float!
    reviewCount: Int!
  }

  type BestEmployeeOfMonth {
    employee: User
    averageRating: Float!
    reviewCount: Int!
    reviewMonth: Int!
    reviewYear: Int!
  }

  type DepartmentBestPerformer {
    department: String!
    employee: User
    averageRating: Float!
    reviewCount: Int!
    reviewMonth: Int!
    reviewYear: Int!
  }

  input AddPerformanceReviewInput {
    employeeId: ID!
    rating: Float!
    feedbackComments: String!
    reviewMonth: Int!
    reviewYear: Int!
  }

  extend type Query {
    getEmployeeReviews(employeeId: ID!): EmployeeReviewDashboard!
    getDepartmentPerformance(reviewMonth: Int, reviewYear: Int): [DepartmentPerformanceStat!]!
    getBestEmployeeOfMonth(reviewMonth: Int, reviewYear: Int): BestEmployeeOfMonth!
    getBestPerformerByDepartment(reviewMonth: Int, reviewYear: Int): [DepartmentBestPerformer!]!
  }

  extend type Mutation {
    addPerformanceReview(input: AddPerformanceReviewInput!): PerformanceReview!
  }
`;
exports.default = performanceTypeDefs;
