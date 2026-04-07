"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const performance_model_1 = require("./performance.model");
const performanceResolvers = {
    Query: {
        getEmployeeReviews: async (_, args, context) => (0, performance_model_1.getEmployeeReviewDashboard)(args.employeeId, context),
        getDepartmentPerformance: async (_, args, context) => (0, performance_model_1.getDepartmentPerformanceStats)(args.reviewMonth, args.reviewYear, context),
        getBestEmployeeOfMonth: async (_, args, context) => (0, performance_model_1.getBestEmployeeOfMonthStat)(args.reviewMonth, args.reviewYear, context),
        getBestPerformerByDepartment: async (_, args, context) => (0, performance_model_1.getBestPerformerByDepartmentStats)(args.reviewMonth, args.reviewYear, context),
    },
    Mutation: {
        addPerformanceReview: async (_, args, context) => (0, performance_model_1.addPerformanceReviewRecord)(args.input, context),
    },
};
exports.default = performanceResolvers;
