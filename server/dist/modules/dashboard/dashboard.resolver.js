"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const employee_model_1 = require("../employee/employee.model");
const dashboard_model_1 = require("./dashboard.model");
const requireAuth = (context) => {
    if (context?.authError)
        throw new apollo_server_express_1.AuthenticationError('Invalid or expired token');
    if (!context?.user)
        throw new apollo_server_express_1.AuthenticationError('You must be logged in');
};
const dashboardResolvers = {
    Query: {
        getDashboardStats: async (_, __, context) => {
            requireAuth(context);
            const role = (0, employee_model_1.getRole)(context);
            if (role !== employee_model_1.ROLE.Admin && role !== employee_model_1.ROLE.HR) {
                throw new apollo_server_express_1.ForbiddenError('You do not have permission to view dashboard analytics');
            }
            return (0, dashboard_model_1.getDashboardStatsSummary)();
        },
    },
};
exports.default = dashboardResolvers;
