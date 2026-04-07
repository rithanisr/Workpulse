import { AuthenticationError, ForbiddenError } from 'apollo-server-express';
import { ROLE, getRole } from '../employee/employee.model';
import { getDashboardStatsSummary } from './dashboard.model';

const requireAuth = (context: any) => {
  if (context?.authError) throw new AuthenticationError('Invalid or expired token');
  if (!context?.user) throw new AuthenticationError('You must be logged in');
};

const dashboardResolvers = {
  Query: {
    getDashboardStats: async (_: any, __: any, context: any) => {
      requireAuth(context);

      const role = getRole(context);
      if (role !== ROLE.Admin && role !== ROLE.HR) {
        throw new ForbiddenError('You do not have permission to view dashboard analytics');
      }

      return getDashboardStatsSummary();
    },
  },
};

export default dashboardResolvers;
