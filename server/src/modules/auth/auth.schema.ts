import gql from 'graphql-tag';

const authTypeDefs = gql`
  enum EmploymentStatus {
    Active
    OnLeave
    Resigned
    Terminated
  }

  type User {
    id: ID!
    name: String
    email: String
    role: String
    employeeId: String
    phoneNumber: String
    department: String
    designation: String
    mobileno: String
    desgination: String
    address: String
    departmentId: String
    jobRoleId: String
    joiningDate: String
    status: EmploymentStatus
    isActive: Boolean
  }

  input LoginInput {
    email: String!
    password: String!
  }

  type LoginResponse {
    message: String
    token: String
    user: User
  }

  type ForgotPasswordResponse {
    message: String!
  }

  type Query {
    hello: String
    getUser(id: ID!): User
  }

  type Mutation {
    loginUser(loginInput: LoginInput!): LoginResponse
    requestPasswordReset(email: String!): ForgotPasswordResponse!
    resetPassword(token: String!, newPassword: String!): ForgotPasswordResponse!
  }
`;

export default authTypeDefs;
