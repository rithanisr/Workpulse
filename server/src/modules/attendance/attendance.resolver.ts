import { AuthenticationError, ForbiddenError, UserInputError } from 'apollo-server-express';
import Attendance from '../../models/Attendance';
import LeaveRequest from '../../models/LeaveRequest';
import User from '../../models/User';
import { getAdminAndHrUserIds, notifyUsers } from '../../services/notificationService';
import { buildAuthUser } from '../auth/auth.model';

const requireAuth = (context: any) => {
  if (context?.authError) {
    throw new AuthenticationError('Invalid or expired token');
  }

  if (!context?.user) {
    throw new AuthenticationError('Authorization required');
  }
};

const ensureEmployee = (context: any) => {
  requireAuth(context);
  if (context.user.role !== 'Employee') {
    throw new ForbiddenError('Only employees can manage their own attendance');
  }
};

const ensureAttendanceViewer = (context: any) => {
  requireAuth(context);
  if (context.user.role !== 'Admin' && context.user.role !== 'HR') {
    throw new ForbiddenError('Only Admin and HR can view team attendance');
  }
};

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
};

const WORK_START_HOUR = 9;
const WORK_START_MINUTE = 0;
const GRACE_PERIOD_MINUTES = 10;
const LATE_CHECKIN_THRESHOLD_MINUTES =
  WORK_START_HOUR * 60 + WORK_START_MINUTE + GRACE_PERIOD_MINUTES;

const getMinutesSinceMidnight = (value: Date) => value.getHours() * 60 + value.getMinutes();

const isLateCheckIn = (value: Date) => getMinutesSinceMidnight(value) > LATE_CHECKIN_THRESHOLD_MINUTES;

const formatAttendance = (record: any) => ({
  id: record.id,
  userId: buildAuthUser(record.userId),
  date: new Date(record.date).toISOString(),
  checkIn: record.checkIn ? new Date(record.checkIn).toISOString() : null,
  checkOut: record.checkOut ? new Date(record.checkOut).toISOString() : null,
  createdAt: new Date(record.createdAt).toISOString(),
  updatedAt: new Date(record.updatedAt).toISOString(),
});

const isApprovedLeaveForDate = async (userId: string, date: Date) => {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const leave = await LeaveRequest.findOne({
    employeeId: userId,
    status: 'Approved',
    fromDate: { $lte: end },
    toDate: { $gte: start },
  });

  return Boolean(leave);
};

const notifyForgotCheckoutIfNeeded = async (user: any) => {
  const previousDay = new Date();
  previousDay.setDate(previousDay.getDate() - 1);
  previousDay.setHours(0, 0, 0, 0);
  const nextDay = new Date(previousDay);
  nextDay.setDate(nextDay.getDate() + 1);

  const openAttendance = await Attendance.findOne({
    userId: user.id,
    date: { $gte: previousDay, $lt: nextDay },
    checkIn: { $exists: true, $ne: null },
    $or: [{ checkOut: null }, { checkOut: { $exists: false } }],
  });

  if (!openAttendance) {
    return;
  }

  const targetIds = await getAdminAndHrUserIds();
    await notifyUsers(
      targetIds,
      'Missed Check-Out',
      `${user.name} did not check out on ${previousDay.toLocaleDateString()}.`,
      { type: 'warning', dedupeKey: `missed-checkout-${user.id}-${previousDay.toISOString()}`, actionUrl: '/attendance' }
    );
};

const createAbsenceNotifications = async () => {
  const now = new Date();
  if (now.getHours() < 10) {
    return;
  }

  const { start, end } = getTodayRange();
  const checkedInUserIds = await Attendance.find({ date: { $gte: start, $lt: end }, checkIn: { $ne: null } }).distinct('userId');
  const employees = await User.find({ role: 'Employee', status: { $ne: 'Terminated' } }).select('_id name');
  const targetIds = await getAdminAndHrUserIds();

  for (const employee of employees) {
    const hasCheckedIn = checkedInUserIds.some((id: any) => String(id) === employee.id);
    if (hasCheckedIn) {
      continue;
    }

    const hasApprovedLeave = await isApprovedLeaveForDate(employee.id, now);
    if (hasApprovedLeave) {
      continue;
    }

    await notifyUsers(
      targetIds,
      'Attendance Alert',
      `${employee.name} has not checked in today and has no approved leave.`,
      { type: 'alert', dedupeKey: `absence-${employee.id}-${start.toISOString()}`, actionUrl: '/attendance' }
    );
  }
};

const findTodayAttendance = async (userId: string) => {
  const { start, end } = getTodayRange();

  return Attendance.findOne({
    userId,
    date: {
      $gte: start,
      $lt: end,
    },
  }).populate('userId');
};

const attendanceResolvers = {
  Query: {
    myAttendance: async (_: any, __: any, context: any) => {
      ensureEmployee(context);

      const records = await Attendance.find({ userId: context.user.id })
        .populate('userId')
        .sort({ date: -1, createdAt: -1 });

      return records.map(formatAttendance);
    },
    teamAttendance: async (_: any, __: any, context: any) => {
      ensureAttendanceViewer(context);
      await createAbsenceNotifications();

      const records = await Attendance.find()
        .populate('userId')
        .sort({ date: -1, createdAt: -1 });

      return records
        .filter((record: any) => record.userId && record.userId.role === 'Employee')
        .map(formatAttendance);
    },
  },
  Mutation: {
    checkIn: async (_: any, __: any, context: any) => {
      ensureEmployee(context);

      const existingAttendance = await findTodayAttendance(context.user.id);
      if (existingAttendance?.checkIn) {
        throw new UserInputError('You have already checked in today');
      }

      const currentUser = await User.findById(context.user.id).select('name email role');
      if (currentUser) {
        await notifyForgotCheckoutIfNeeded(currentUser);
      }

      const now = new Date();
      const { start } = getTodayRange();

      const record = existingAttendance
        ? await Attendance.findByIdAndUpdate(
            existingAttendance.id,
            { checkIn: now },
            { new: true }
          ).populate('userId')
        : await Attendance.create({
            userId: context.user.id,
            date: start,
            checkIn: now,
          }).then((created) => Attendance.findById(created.id).populate('userId'));

      if (!record) {
        throw new UserInputError('Failed to record check in');
      }

      if (currentUser && isLateCheckIn(now)) {
        const targetIds = await getAdminAndHrUserIds();
        await notifyUsers(
          targetIds,
          'Late Check-In Alert',
          `${currentUser.name} checked in late at ${now.toLocaleTimeString()} after the 9:10 AM grace time.`,
          { type: 'warning', dedupeKey: `late-checkin-${currentUser.id}-${start.toISOString()}`, actionUrl: '/attendance' }
        );
      }

      return formatAttendance(record);
    },
    checkOut: async (_: any, __: any, context: any) => {
      ensureEmployee(context);

      const existingAttendance = await findTodayAttendance(context.user.id);
      if (!existingAttendance?.checkIn) {
        throw new UserInputError('You must check in before checking out');
      }
      if (existingAttendance.checkOut) {
        throw new UserInputError('You have already checked out today');
      }

      const updatedRecord = await Attendance.findByIdAndUpdate(
        existingAttendance.id,
        { checkOut: new Date() },
        { new: true }
      ).populate('userId');

      if (!updatedRecord) {
        throw new UserInputError('Failed to record check out');
      }

      return formatAttendance(updatedRecord);
    },
  },
};

export default attendanceResolvers;
