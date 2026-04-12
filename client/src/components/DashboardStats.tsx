import React, { useMemo } from 'react';
import { gql, useQuery } from '@apollo/client';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Grid,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import PersonOffRoundedIcon from '@mui/icons-material/PersonOffRounded';
import TimerRoundedIcon from '@mui/icons-material/TimerRounded';
import DashboardAnalyticsPanel from './dashboard/DashboardAnalyticsPanel';
import DashboardAvailabilityWidget from './dashboard/DashboardAvailabilityWidget';
import DashboardNotificationPanel from './dashboard/DashboardNotificationPanel';
import DashboardPendingActions from './dashboard/DashboardPendingActions';
import DashboardPerformanceCharts from './dashboard/DashboardPerformanceCharts';
import DashboardPerformanceSpotlight from './dashboard/DashboardPerformanceSpotlight';
import DashboardQuickActions from './dashboard/DashboardQuickActions';
import PerformanceReviewTable from './dashboard/PerformanceReviewTable';
import {
  getFallbackEmployeePerformance,
  getFallbackPerformanceOverview,
} from './dashboard/performanceFallback';
import { formatTimeDisplay, getAttendancePolicy, getLateThresholdMinutes } from '../lib/systemSettings';
import {
  AvailabilityItem,
  BestEmployeeOfMonthResponse,
  BestPerformerByDepartmentResponse,
  DepartmentPerformanceResponse,
  DashboardEmployee,
  DashboardNotification,
  DashboardStatsResponse,
  EmployeeReviewDashboardResponse,
  EmployeeDirectoryResponse,
  LeaveResponse,
  NotificationResponse,
  PendingActionItem,
  TeamAttendanceResponse,
} from './dashboard/dashboardTypes';

const GET_DASHBOARD_STATS = gql`
  query GetDashboardStats {
    getDashboardStats {
      totalUsers
      totalEmployees
      totalHR
      activeEmployees
      inactiveEmployees
      departmentCounts {
        department
        count
      }
    }
  }
`;

const GET_TODAY_ATTENDANCE = gql`
  query GetTodayAttendance {
    teamAttendance {
      id
      date
      checkIn
      checkOut
      userId {
        id
        name
        employeeId
        department
        departmentId
        designation
      }
    }
  }
`;

const GET_NOTIFICATIONS = gql`
  query GetNotifications {
    myNotifications {
      id
      title
      message
      type
      actionUrl
      isRead
      createdAt
    }
    unreadNotificationCount
  }
`;

const GET_PENDING_ACTIONS = gql`
  query GetPendingActions {
    allLeaves {
      id
      leaveType
      fromDate
      toDate
      status
      employeeId {
        id
        name
      }
    }
    getAll(page: 1, limit: 500) {
      users {
        id
        name
        email
        role
        employeeId
        department
        designation
        joiningDate
      }
    }
  }
`;

const GET_PERFORMANCE_OVERVIEW = gql`
  query GetPerformanceOverview($reviewMonth: Int, $reviewYear: Int) {
    getBestEmployeeOfMonth(reviewMonth: $reviewMonth, reviewYear: $reviewYear) {
      employee {
        id
        name
        employeeId
        department
        designation
        role
      }
      averageRating
      reviewCount
      reviewMonth
      reviewYear
    }
    getBestPerformerByDepartment(reviewMonth: $reviewMonth, reviewYear: $reviewYear) {
      department
      averageRating
      reviewCount
      reviewMonth
      reviewYear
      employee {
        id
        name
        employeeId
        department
        designation
        role
      }
    }
    getDepartmentPerformance(reviewMonth: $reviewMonth, reviewYear: $reviewYear) {
      department
      averageRating
      reviewCount
    }
  }
`;

const GET_EMPLOYEE_PERFORMANCE = gql`
  query GetEmployeePerformance($employeeId: ID!) {
    getEmployeeReviews(employeeId: $employeeId) {
      reviews {
        id
        department
        designation
        rating
        feedbackComments
        reviewMonth
        reviewYear
        createdAt
        employeeId {
          id
          name
          employeeId
          department
          designation
          role
        }
        reviewerId {
          id
          name
          employeeId
          department
          designation
          role
        }
      }
      monthlyTrend {
        label
        month
        year
        averageRating
        reviewCount
      }
      designationBreakdown {
        designation
        averageRating
        reviewCount
      }
    }
  }
`;

const StatsCard = ({
  title,
  value,
  subtitle,
  accent,
  icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  accent: string;
  icon: React.ReactNode;
}) => (
  <Card
    sx={{
      height: '100%',
      borderRadius: 4,
      border: '1px solid rgba(15, 23, 42, 0.05)',
      boxShadow: '0 14px 40px rgba(15, 23, 42, 0.05)',
      background: 'linear-gradient(180deg, #ffffff 0%, #fbfcff 100%)',
    }}
  >
    <CardContent>
      <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mb: 2.5 }}>
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: '50%',
            display: 'grid',
            placeItems: 'center',
            backgroundColor: `${accent}14`,
            color: accent,
          }}
        >
          {icon}
        </Box>
        <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#1b274f' }}>
          {title}
        </Typography>
      </Stack>
      <Typography variant="h4" sx={{ fontWeight: 800, color: '#111827' }}>
        {value}
      </Typography>
      {subtitle && (
        <Typography variant="body2" sx={{ color: '#66738f', mt: 1.25 }}>
          {subtitle}
        </Typography>
      )}
    </CardContent>
  </Card>
);

const localDateKey = (value: Date) =>
  `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(
    value.getDate()
  ).padStart(2, '0')}`;

const sameDay = (value: string, date: Date) => {
  const target = new Date(value);
  return localDateKey(target) === localDateKey(date);
};

const getMinutesFromDate = (value: string) => {
  const date = new Date(value);
  return date.getHours() * 60 + date.getMinutes();
};

const formatAverageTime = (minutes: number | null) => {
  if (minutes === null) {
    return '--:--';
  }

  const safeMinutes = ((Math.round(minutes) % (24 * 60)) + 24 * 60) % (24 * 60);
  const hours24 = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;

  return `${String(hours12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${suffix}`;
};

const isLeaveActiveOnDate = (fromDate: string, toDate: string, date: Date) => {
  const start = new Date(fromDate);
  const end = new Date(toDate);
  const current = new Date(date);
  start.setHours(0, 0, 0, 0);
  end.setHours(23, 59, 59, 999);
  current.setHours(12, 0, 0, 0);

  return start <= current && end >= current;
};

const getDepartmentName = (employee: Partial<DashboardEmployee> & { departmentId?: string; userId?: any }) =>
  employee.department ??
  employee.departmentId ??
  employee.userId?.department ??
  employee.userId?.departmentId ??
  'Unassigned';

const alignedGridColumns = {
  xs: '1fr',
  sm: 'repeat(2, minmax(0, 1fr))',
  lg: 'repeat(10, minmax(0, 1fr))',
};

const DashboardStats: React.FC = () => {
  const role = localStorage.getItem('role') ?? 'Employee';
  const userId = localStorage.getItem('userId') ?? '';
  const canViewStats = role === 'Admin' || role === 'HR';
  const today = useMemo(() => new Date(), []);
  const attendancePolicy = useMemo(() => getAttendancePolicy(), []);
  const lateCheckinThresholdMinutes = useMemo(() => getLateThresholdMinutes(), []);

  const statsQuery = useQuery<DashboardStatsResponse>(GET_DASHBOARD_STATS, {
    skip: !canViewStats,
  });
  const attendanceQuery = useQuery<TeamAttendanceResponse>(GET_TODAY_ATTENDANCE, {
    skip: !canViewStats,
  });
  const notificationQuery = useQuery<NotificationResponse>(GET_NOTIFICATIONS, {
    skip: !canViewStats,
    pollInterval: 30000,
  });
  const pendingQuery = useQuery<{ allLeaves: LeaveResponse['allLeaves']; getAll: EmployeeDirectoryResponse['getAll'] }>(GET_PENDING_ACTIONS, {
    skip: !canViewStats,
  });
  const performanceOverviewQuery = useQuery<
    BestEmployeeOfMonthResponse & BestPerformerByDepartmentResponse & DepartmentPerformanceResponse
  >(GET_PERFORMANCE_OVERVIEW, {
    variables: { reviewMonth: today.getMonth() + 1, reviewYear: today.getFullYear() },
    skip: !userId,
  });
  const employeePerformanceQuery = useQuery<EmployeeReviewDashboardResponse>(GET_EMPLOYEE_PERFORMANCE, {
    variables: { employeeId: userId },
    skip: !userId || role !== 'Employee',
  });

  const loading =
    performanceOverviewQuery.loading ||
    employeePerformanceQuery.loading ||
    (canViewStats &&
      (statsQuery.loading ||
        attendanceQuery.loading ||
        notificationQuery.loading ||
        pendingQuery.loading));
  const error =
    performanceOverviewQuery.error ||
    employeePerformanceQuery.error ||
    (canViewStats &&
      (statsQuery.error ||
        attendanceQuery.error ||
        notificationQuery.error ||
        pendingQuery.error));

  const stats = statsQuery.data?.getDashboardStats;

  const unreadCount = notificationQuery.data?.unreadNotificationCount ?? 0;
const attendanceRecords = useMemo(
  () => attendanceQuery.data?.teamAttendance ?? [],
  [attendanceQuery.data]
);

const notifications = useMemo(
  () => notificationQuery.data?.myNotifications ?? [],
  [notificationQuery.data]
);

const leaves = useMemo(
  () => pendingQuery.data?.allLeaves ?? [],
  [pendingQuery.data]
);

const employees = useMemo(
  () =>
    (pendingQuery.data?.getAll?.users ?? []).filter(
      (user) => user.role !== 'Admin' || role === 'Admin'
    ),
  [pendingQuery.data, role]
);

  const checkedInToday = useMemo(
    () => attendanceRecords.filter((record) => sameDay(record.date, today) && record.checkIn).length,
    [attendanceRecords, today]
  );

  const onLeaveTodayIds = useMemo(
    () =>
      new Set(
        leaves
          .filter((leave) => leave.status === 'Approved' && isLeaveActiveOnDate(leave.fromDate, leave.toDate, today))
          .map((leave) => leave.employeeId.id)
      ),
    [leaves, today]
  );

  const presentTodayIds = useMemo(
    () =>
      new Set(
        attendanceRecords
          .filter((record) => sameDay(record.date, today) && record.checkIn)
          .map((record) => record.userId.id)
      ),
    [attendanceRecords, today]
  );

  const presentToday = presentTodayIds.size;
  const onLeaveToday = onLeaveTodayIds.size;
  const totalPeople = stats?.totalUsers ?? employees.length;
  const absentToday = Math.max(totalPeople - presentToday - onLeaveToday, 0);
  const lateArrivalsToday = useMemo(
    () =>
      attendanceRecords.filter((record) => {
        if (!record.checkIn || !sameDay(record.checkIn, today)) {
          return false;
        }

        return getMinutesFromDate(record.checkIn) > lateCheckinThresholdMinutes;
      }).length,
    [attendanceRecords, lateCheckinThresholdMinutes, today]
  );
  const averageCheckInTime = useMemo(() => {
    const checkInMinutes = attendanceRecords
      .filter((record) => record.checkIn && sameDay(record.checkIn, today))
      .map((record) => getMinutesFromDate(record.checkIn!));

    if (checkInMinutes.length === 0) {
      return '--:--';
    }

    const totalMinutes = checkInMinutes.reduce((sum, current) => sum + current, 0);
    return formatAverageTime(totalMinutes / checkInMinutes.length);
  }, [attendanceRecords, today]);

  const pendingActions = useMemo<PendingActionItem[]>(() => {
    const items: PendingActionItem[] = [];

    leaves
      .filter((leave) => leave.status === 'Pending')
      .slice(0, 3)
      .forEach((leave) => {
        items.push({
          id: `leave-${leave.id}`,
          employeeName: leave.employeeId.name,
          label: `Pending leave approval for ${leave.leaveType}`,
          actionUrl: '/leave/approvals',
        });
      });

    employees
      .filter((employee) => {
        if (!employee.joiningDate) return false;
        const joined = new Date(employee.joiningDate);
        const diffDays = Math.floor((today.getTime() - joined.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays >= 80 && diffDays <= 95;
      })
      .slice(0, 2)
      .forEach((employee) => {
        items.push({
          id: `probation-${employee.id}`,
          employeeName: employee.name,
          label: 'Probation review pending',
          actionUrl: `/employees/${employee.id}`,
        });
      });

    attendanceRecords
      .filter((record) => record.checkIn && !record.checkOut)
      .slice(0, 2)
      .forEach((record) => {
        items.push({
          id: `attendance-${record.id}`,
          employeeName: record.userId.name,
          label: 'Attendance correction pending for missing checkout',
          actionUrl: '/attendance',
        });
      });

    return items.slice(0, 6);
  }, [attendanceRecords, employees, leaves, today]);

  const availabilityItems = useMemo<AvailabilityItem[]>(() => {
    const departmentMap = new Map<string, AvailabilityItem>();

    employees.forEach((employee) => {
      const department = getDepartmentName(employee);
      if (!departmentMap.has(department)) {
        departmentMap.set(department, {
          department,
          present: 0,
          onLeave: 0,
          absent: 0,
        });
      }

      const item = departmentMap.get(department)!;
      if (presentTodayIds.has(employee.id)) {
        item.present += 1;
      } else if (onLeaveTodayIds.has(employee.id)) {
        item.onLeave += 1;
      } else {
        item.absent += 1;
      }
    });

    return Array.from(departmentMap.values()).sort((a, b) => a.department.localeCompare(b.department));
  }, [employees, onLeaveTodayIds, presentTodayIds]);

  const weeklyTrend = useMemo(() => {
    return Array.from({ length: 7 }).map((_, index) => {
      const target = new Date(today);
      target.setDate(today.getDate() - (6 - index));
      const label = target.toLocaleDateString(undefined, { weekday: 'short' });

      const present = attendanceRecords.filter((record) => sameDay(record.date, target) && record.checkIn).length;
      const leave = leaves.filter(
        (item) => item.status === 'Approved' && isLeaveActiveOnDate(item.fromDate, item.toDate, target)
      ).length;
      const absent = Math.max(totalPeople - present - leave, 0);

      return { label, present, leave, absent };
    });
  }, [attendanceRecords, leaves, today, totalPeople]);

  const extraNotifications = useMemo<DashboardNotification[]>(() => {
    const generated: DashboardNotification[] = [];

    employees.forEach((employee) => {
      if (!employee.joiningDate) return;
      const joinDate = new Date(employee.joiningDate);
      if (
        joinDate.getDate() === today.getDate() &&
        joinDate.getMonth() === today.getMonth()
      ) {
        generated.push({
          id: `anniversary-${employee.id}`,
          title: 'Work Anniversary',
          message: `${employee.name} has a work anniversary today.`,
          type: 'success',
          actionUrl: `/employees/${employee.id}`,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }

      const diffDays = Math.floor((today.getTime() - joinDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 90) {
        generated.push({
          id: `probation-reminder-${employee.id}`,
          title: 'Probation Completion Reminder',
          message: `${employee.name} is completing probation today.`,
          type: 'warning',
          actionUrl: `/employees/${employee.id}`,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
      }
    });

    const overlappingLeaves = leaves.filter((leave) => leave.status === 'Approved' && isLeaveActiveOnDate(leave.fromDate, leave.toDate, today));
    if (overlappingLeaves.length >= 3) {
      generated.push({
        id: 'leave-overlap-warning',
        title: 'Leave Overlap Warning',
        message: 'Multiple team members are on leave today. Team availability may be at risk.',
        type: 'warning',
        actionUrl: '/leave/approvals',
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }

    return generated;
  }, [employees, leaves, today]);

  const dashboardNotifications = useMemo(
    () => [...notifications, ...extraNotifications].slice(0, 12),
    [extraNotifications, notifications]
  );
  const performanceOverview = performanceOverviewQuery.data;
  const employeePerformance = employeePerformanceQuery.data?.getEmployeeReviews;
  const hasPerformanceOverviewData =
    Boolean(performanceOverview?.getBestEmployeeOfMonth?.employee) ||
    (performanceOverview?.getBestPerformerByDepartment?.length ?? 0) > 0 ||
    (performanceOverview?.getDepartmentPerformance?.length ?? 0) > 0;
  const fallbackPerformanceOverview = useMemo(
    () => getFallbackPerformanceOverview(today.getMonth() + 1, today.getFullYear()),
    [today]
  );
  const fallbackEmployeePerformance = useMemo(
    () =>
      getFallbackEmployeePerformance(
        userId,
        localStorage.getItem('userName') ?? 'Sample Employee',
        today.getFullYear()
      ).getEmployeeReviews,
    [today, userId]
  );
  const resolvedPerformanceOverview = hasPerformanceOverviewData
    ? performanceOverview ?? fallbackPerformanceOverview
    : fallbackPerformanceOverview;
  const resolvedEmployeePerformance =
    role === 'Employee' && (!employeePerformance || employeePerformance.reviews.length === 0)
      ? fallbackEmployeePerformance
      : employeePerformance;

  if (loading) {
    return (
      <Grid container spacing={2}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Grid item xs={12} sm={6} key={index}>
            <Skeleton variant="rounded" height={132} />
          </Grid>
        ))}
        <Grid item xs={12}>
          <Skeleton variant="rounded" height={210} />
        </Grid>
        <Grid item xs={12}>
          <Skeleton variant="rounded" height={320} />
        </Grid>
      </Grid>
    );
  }

  if (error) {
    return (
      <Alert severity="error">
        Failed to load enhanced dashboard data.
      </Alert>
    );
  }

  return (
    <Stack spacing={2}>
      {canViewStats && (
        <>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: alignedGridColumns,
              gap: 2,
            }}
          >
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 1', lg: 'span 2' } }}>
              <StatsCard
                title="Total Employees in Organization"
                value={totalPeople}
                subtitle="Admin, HR, and employees combined"
                accent="#4f46e5"
                icon={<GroupsRoundedIcon fontSize="small" />}
              />
            </Box>
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 1', lg: 'span 2' } }}>
              <StatsCard
                title="Total Employees Present"
                value={presentToday}
                subtitle={`${checkedInToday} checked in today`}
                accent="#2563eb"
                icon={<CheckCircleRoundedIcon fontSize="small" />}
              />
            </Box>
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 1', lg: 'span 2' } }}>
              <StatsCard
                title="Late Arrivals Today"
                value={lateArrivalsToday}
                subtitle={`Check-ins recorded after ${formatTimeDisplay(
                  attendancePolicy.workStartTime
                )} + ${attendancePolicy.lateGraceMinutes} mins`}
                accent="#f59e0b"
                icon={<AccessTimeRoundedIcon fontSize="small" />}
              />
            </Box>
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 1', lg: 'span 2' } }}>
              <StatsCard
                title="Employees Absent"
                value={absentToday}
                subtitle={`${onLeaveToday} on approved leave today`}
                accent="#ef4444"
                icon={<PersonOffRoundedIcon fontSize="small" />}
              />
            </Box>
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 1', lg: 'span 2' } }}>
              <StatsCard
                title="Average Check-In Time"
                value={averageCheckInTime}
                subtitle="Average of today's employee check-ins"
                accent="#6366f1"
                icon={<TimerRoundedIcon fontSize="small" />}
              />
            </Box>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: alignedGridColumns,
              gap: 2,
            }}
          >
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 2', lg: 'span 5' } }}>
              <DashboardQuickActions role={role} />
            </Box>
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 2', lg: 'span 5' } }}>
              <DashboardPendingActions items={pendingActions} />
            </Box>
          </Box>

          <Box sx={{ width: '100%' }}>
            <DashboardNotificationPanel
              notifications={dashboardNotifications}
              unreadCount={unreadCount}
              onRefresh={async () => {
                await notificationQuery.refetch();
              }}
            />
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: alignedGridColumns,
              gap: 2,
            }}
          >
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 2', lg: 'span 6' } }}>
              <DashboardAnalyticsPanel
                presentToday={presentToday}
                onLeaveToday={onLeaveToday}
                absentToday={absentToday}
                weeklyTrend={weeklyTrend}
              />
            </Box>
            <Box sx={{ gridColumn: { xs: 'span 1', sm: 'span 2', lg: 'span 4' } }}>
              <DashboardAvailabilityWidget items={availabilityItems} />
            </Box>
          </Box>
        </>
      )}

      <Stack spacing={2}>
        <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f' }}>
          Performance Overview
        </Typography>
        <DashboardPerformanceSpotlight
          bestEmployee={
            resolvedPerformanceOverview.getBestEmployeeOfMonth
          }
          departmentBestPerformers={resolvedPerformanceOverview.getBestPerformerByDepartment}
        />
        <DashboardPerformanceCharts
          departmentPerformance={resolvedPerformanceOverview.getDepartmentPerformance}
          monthlyTrend={resolvedEmployeePerformance?.monthlyTrend}
          designationBreakdown={resolvedEmployeePerformance?.designationBreakdown}
          isEmployeeView={role === 'Employee'}
        />
        {role === 'Employee' && (
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#1b274f', mb: 1.5 }}>
              My Recent Reviews
            </Typography>
            <PerformanceReviewTable reviews={resolvedEmployeePerformance?.reviews ?? []} />
          </Box>
        )}
      </Stack>

      <Paper sx={{ p: 2.5, borderRadius: 4 }}>
        <Typography variant="body2" sx={{ color: '#66738f' }}>
          {role === 'Admin'
            ? 'Admin view includes company-wide attendance, leave, and lifecycle activity.'
            : 'HR view focuses on employee attendance, leave activity, and lifecycle reminders.'}
        </Typography>
        <Typography variant="caption" sx={{ color: '#8b95ac', display: 'block', mt: 1 }}>
          Birthday notifications are not shown yet because employee birthdate data is not currently stored in the system.
        </Typography>
      </Paper>
    </Stack>
  );
};

export default DashboardStats;
