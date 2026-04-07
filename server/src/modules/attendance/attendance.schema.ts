import gql from 'graphql-tag';

const attendanceTypeDefs = gql`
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

export default attendanceTypeDefs;
