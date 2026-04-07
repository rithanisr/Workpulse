import {
  addPerformanceReviewRecord,
  getBestEmployeeOfMonthStat,
  getBestPerformerByDepartmentStats,
  getDepartmentPerformanceStats,
  getEmployeeReviewDashboard,
} from './performance.model';

const performanceResolvers = {
  Query: {
    getEmployeeReviews: async (_: any, args: { employeeId: string }, context: any) =>
      getEmployeeReviewDashboard(args.employeeId, context),
    getDepartmentPerformance: async (
      _: any,
      args: { reviewMonth?: number; reviewYear?: number },
      context: any
    ) => getDepartmentPerformanceStats(args.reviewMonth, args.reviewYear, context),
    getBestEmployeeOfMonth: async (
      _: any,
      args: { reviewMonth?: number; reviewYear?: number },
      context: any
    ) => getBestEmployeeOfMonthStat(args.reviewMonth, args.reviewYear, context),
    getBestPerformerByDepartment: async (
      _: any,
      args: { reviewMonth?: number; reviewYear?: number },
      context: any
    ) => getBestPerformerByDepartmentStats(args.reviewMonth, args.reviewYear, context),
  },
  Mutation: {
    addPerformanceReview: async (
      _: any,
      args: {
        input: {
          employeeId: string;
          rating: number;
          feedbackComments: string;
          reviewMonth: number;
          reviewYear: number;
        };
      },
      context: any
    ) => addPerformanceReviewRecord(args.input, context),
  },
};

export default performanceResolvers;
