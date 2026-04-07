"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const attendance_schema_1 = __importDefault(require("../modules/attendance/attendance.schema"));
const auth_schema_1 = __importDefault(require("../modules/auth/auth.schema"));
const dashboard_schema_1 = __importDefault(require("../modules/dashboard/dashboard.schema"));
const employee_schema_1 = __importDefault(require("../modules/employee/employee.schema"));
const leave_schema_1 = __importDefault(require("../modules/leave/leave.schema"));
const notification_schema_1 = __importDefault(require("../modules/notification/notification.schema"));
const performance_schema_1 = __importDefault(require("../modules/performance/performance.schema"));
exports.default = [auth_schema_1.default, employee_schema_1.default, dashboard_schema_1.default, leave_schema_1.default, attendance_schema_1.default, notification_schema_1.default, performance_schema_1.default];
