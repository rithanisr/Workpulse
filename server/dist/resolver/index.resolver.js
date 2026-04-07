"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const attendance_resolver_1 = __importDefault(require("../modules/attendance/attendance.resolver"));
const auth_resolver_1 = __importDefault(require("../modules/auth/auth.resolver"));
const dashboard_resolver_1 = __importDefault(require("../modules/dashboard/dashboard.resolver"));
const employee_resolver_1 = __importDefault(require("../modules/employee/employee.resolver"));
const leave_resolver_1 = __importDefault(require("../modules/leave/leave.resolver"));
const notification_resolver_1 = __importDefault(require("../modules/notification/notification.resolver"));
const performance_resolver_1 = __importDefault(require("../modules/performance/performance.resolver"));
exports.default = [auth_resolver_1.default, employee_resolver_1.default, dashboard_resolver_1.default, leave_resolver_1.default, attendance_resolver_1.default, notification_resolver_1.default, performance_resolver_1.default];
