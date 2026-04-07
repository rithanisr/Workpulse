"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboardStatsSummary = void 0;
const User_1 = __importDefault(require("../../models/User"));
const employee_model_1 = require("../employee/employee.model");
const getDashboardStatsSummary = async () => {
    const [userCounts, employeeStatusCounts, departmentCounts] = await Promise.all([
        User_1.default.aggregate([
            {
                $facet: {
                    totalUsers: [{ $count: 'count' }],
                    totalEmployees: [{ $match: { role: employee_model_1.ROLE.Employee } }, { $count: 'count' }],
                    totalHR: [{ $match: { role: employee_model_1.ROLE.HR } }, { $count: 'count' }],
                },
            },
        ]),
        User_1.default.aggregate([
            { $match: { role: employee_model_1.ROLE.Employee } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                },
            },
        ]),
        User_1.default.aggregate([
            { $match: { role: employee_model_1.ROLE.Employee } },
            {
                $project: {
                    department: {
                        $ifNull: ['$department', '$departmentId'],
                    },
                },
            },
            {
                $match: {
                    department: { $nin: [null, ''] },
                },
            },
            {
                $group: {
                    _id: '$department',
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]),
    ]);
    const counts = userCounts[0] ?? {};
    const activeEmployees = employeeStatusCounts
        .filter((item) => item._id === 'Active' || item._id === 'OnLeave')
        .reduce((sum, item) => sum + item.count, 0);
    const inactiveEmployees = employeeStatusCounts
        .filter((item) => item._id === 'Resigned' || item._id === 'Terminated')
        .reduce((sum, item) => sum + item.count, 0);
    return {
        totalUsers: counts.totalUsers?.[0]?.count ?? 0,
        totalEmployees: counts.totalEmployees?.[0]?.count ?? 0,
        totalHR: counts.totalHR?.[0]?.count ?? 0,
        activeEmployees,
        inactiveEmployees,
        departmentCounts: departmentCounts.map((item) => ({
            department: item._id,
            count: item.count,
        })),
    };
};
exports.getDashboardStatsSummary = getDashboardStatsSummary;
