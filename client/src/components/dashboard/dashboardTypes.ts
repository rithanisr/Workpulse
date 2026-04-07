export interface DepartmentCount {
  department: string;
  count: number;
}

export interface DashboardStatsResponse {
  getDashboardStats: {
    totalUsers: number;
    totalEmployees: number;
    totalHR: number;
    activeEmployees: number;
    inactiveEmployees: number;
    departmentCounts: DepartmentCount[];
  };
}

export interface DashboardEmployee {
  id: string;
  name: string;
  email: string;
  role: string;
  employeeId?: string;
  department?: string;
  designation?: string;
  joiningDate?: string;
}

export interface EmployeeDirectoryResponse {
  getAll: {
    users: DashboardEmployee[];
  };
}

export interface AttendanceRecord {
  id: string;
  date: string;
  checkIn?: string | null;
  checkOut?: string | null;
  userId: {
    id: string;
    name: string;
    employeeId?: string;
    designation?: string;
    department?: string;
    departmentId?: string;
  };
}

export interface TeamAttendanceResponse {
  teamAttendance: AttendanceRecord[];
}

export interface LeaveRecord {
  id: string;
  leaveType: string;
  fromDate: string;
  toDate: string;
  reason: string;
  status: string;
  employeeId: {
    id: string;
    name: string;
  };
}

export interface LeaveResponse {
  allLeaves: LeaveRecord[];
}

export interface DashboardNotification {
  id: string;
  title: string;
  message: string;
  type: string;
  actionUrl?: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationResponse {
  myNotifications: DashboardNotification[];
  unreadNotificationCount: number;
}

export interface PendingActionItem {
  id: string;
  label: string;
  employeeName: string;
  actionUrl: string;
}

export interface AvailabilityItem {
  department: string;
  present: number;
  onLeave: number;
  absent: number;
}

export interface PerformanceUserSummary {
  id: string;
  name?: string;
  employeeId?: string;
  department?: string;
  designation?: string;
  role?: string;
}

export interface PerformanceReviewItem {
  id: string;
  employeeId: PerformanceUserSummary;
  reviewerId: PerformanceUserSummary;
  department: string;
  designation: string;
  rating: number;
  feedbackComments: string;
  reviewMonth: number;
  reviewYear: number;
  createdAt: string;
}

export interface MonthlyPerformancePoint {
  label: string;
  month: number;
  year: number;
  averageRating: number;
  reviewCount: number;
}

export interface DesignationPerformancePoint {
  designation: string;
  averageRating: number;
  reviewCount: number;
}

export interface EmployeeReviewDashboardResponse {
  getEmployeeReviews: {
    reviews: PerformanceReviewItem[];
    monthlyTrend: MonthlyPerformancePoint[];
    designationBreakdown: DesignationPerformancePoint[];
  };
}

export interface DepartmentPerformanceStat {
  department: string;
  averageRating: number;
  reviewCount: number;
}

export interface DepartmentPerformanceResponse {
  getDepartmentPerformance: DepartmentPerformanceStat[];
}

export interface BestEmployeeOfMonthResponse {
  getBestEmployeeOfMonth: {
    employee: PerformanceUserSummary | null;
    averageRating: number;
    reviewCount: number;
    reviewMonth: number;
    reviewYear: number;
  };
}

export interface DepartmentBestPerformer {
  department: string;
  employee: PerformanceUserSummary | null;
  averageRating: number;
  reviewCount: number;
  reviewMonth: number;
  reviewYear: number;
}

export interface BestPerformerByDepartmentResponse {
  getBestPerformerByDepartment: DepartmentBestPerformer[];
}
