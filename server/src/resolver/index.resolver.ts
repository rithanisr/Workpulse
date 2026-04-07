import attendanceResolvers from '../modules/attendance/attendance.resolver';
import authResolvers from '../modules/auth/auth.resolver';
import dashboardResolvers from '../modules/dashboard/dashboard.resolver';
import employeeResolvers from '../modules/employee/employee.resolver';
import leaveResolvers from '../modules/leave/leave.resolver';
import notificationResolvers from '../modules/notification/notification.resolver';
import performanceResolvers from '../modules/performance/performance.resolver';

export default [authResolvers, employeeResolvers, dashboardResolvers, leaveResolvers, attendanceResolvers, notificationResolvers, performanceResolvers];
