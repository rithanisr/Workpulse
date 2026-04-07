import gql from 'graphql-tag';

const leaveTypeDefs = gql`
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

export default leaveTypeDefs;
