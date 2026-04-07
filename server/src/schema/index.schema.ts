import attendanceTypeDefs from '../modules/attendance/attendance.schema';
import authTypeDefs from '../modules/auth/auth.schema';
import dashboardTypeDefs from '../modules/dashboard/dashboard.schema';
import employeeTypeDefs from '../modules/employee/employee.schema';
import leaveTypeDefs from '../modules/leave/leave.schema';
import notificationTypeDefs from '../modules/notification/notification.schema';
import performanceTypeDefs from '../modules/performance/performance.schema';

export default [authTypeDefs, employeeTypeDefs, dashboardTypeDefs, leaveTypeDefs, attendanceTypeDefs, notificationTypeDefs, performanceTypeDefs];
