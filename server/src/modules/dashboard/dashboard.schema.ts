import gql from 'graphql-tag';

const dashboardTypeDefs = gql`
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

export default dashboardTypeDefs;
