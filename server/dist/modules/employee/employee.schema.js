"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_tag_1 = __importDefault(require("graphql-tag"));
const employeeTypeDefs = (0, graphql_tag_1.default) `
  scalar Upload

  type Data {
    id: ID
    name: String
    email: String
    role: String
    employeeId: String
    phoneNumber: String
    department: String
    designation: String
    joiningDate: String
    address: String
    bloodGroup: String
    country: String
    state: String
    city: String
    jobType: String
    profileImage: String
    salary: Float
    salaryType: String
    reportingManagerId: ID
    status: EmploymentStatus
    mobileno: String
    desgination: String
    departmentId: String
    jobRoleId: String
  }

  type PaginatedUsers {
    users: [Data]
    totalCount: Int
    currentPage: Int
    totalPages: Int
  }

  type UploadProfileImageResponse {
    message: String
    profileImage: String
    user: Data
  }

  type DeleteDataResponse {
    success: Boolean!
    message: String
  }

  input DataInput {
    name: String
    email: String
    systemRole: String
    temporaryPassword: String
    password: String
    phoneNumber: String
    department: String
    designation: String
    joiningDate: String
    employeeId: String
    salary: Float
    salaryType: String
    reportingManagerId: ID
    role: String
    status: EmploymentStatus
    address: String
    bloodGroup: String
    country: String
    state: String
    city: String
    jobType: String
    profileImage: String
    mobileno: String
    desgination: String
    departmentId: String
    jobRoleId: String
    isActive: Boolean
  }

  input UpdateMyProfileInput {
    phoneNumber: String
    address: String
    bloodGroup: String
    country: String
    state: String
    city: String
    profileImage: String
    password: String
  }

  extend type Query {
    getAll(page: Int, limit: Int, search: String, role: String, department: String): PaginatedUsers
    getData(id: ID!): Data
  }

  extend type Mutation {
    createData(data: DataInput): Data
    updateData(id: ID!, data: DataInput!): Data
    updateMyProfile(input: UpdateMyProfileInput!): Data
    uploadProfileImage(file: Upload!): UploadProfileImageResponse!
    deleteData(id: ID!): DeleteDataResponse!
  }
`;
exports.default = employeeTypeDefs;
