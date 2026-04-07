"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const Attendance_1 = __importDefault(require("../../models/Attendance"));
const LeaveRequest_1 = __importDefault(require("../../models/LeaveRequest"));
const User_1 = __importDefault(require("../../models/User"));
const notificationService_1 = require("../../services/notificationService");
const auth_model_1 = require("../auth/auth.model");
const requireAuth = (context) => {
    if (context?.authError) {
        throw new apollo_server_express_1.AuthenticationError('Invalid or expired token');
    }
    if (!context?.user) {
        throw new apollo_server_express_1.AuthenticationError('Authorization required');
    }
};
const ensureEmployee = (context) => {
    requireAuth(context);
    if (context.user.role !== 'Employee') {
        throw new apollo_server_express_1.ForbiddenError('Only employees can manage their own attendance');
    }
};
const ensureAttendanceViewer = (context) => {
    requireAuth(context);
    if (context.user.role !== 'Admin' && context.user.role !== 'HR') {
        throw new apollo_server_express_1.ForbiddenError('Only Admin and HR can view team attendance');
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
const LATE_CHECKIN_THRESHOLD_MINUTES = WORK_START_HOUR * 60 + WORK_START_MINUTE + GRACE_PERIOD_MINUTES;
const getMinutesSinceMidnight = (value) => value.getHours() * 60 + value.getMinutes();
const isLateCheckIn = (value) => getMinutesSinceMidnight(value) > LATE_CHECKIN_THRESHOLD_MINUTES;
const formatAttendance = (record) => ({
    id: record.id,
    userId: (0, auth_model_1.buildAuthUser)(record.userId),
    date: new Date(record.date).toISOString(),
    checkIn: record.checkIn ? new Date(record.checkIn).toISOString() : null,
    checkOut: record.checkOut ? new Date(record.checkOut).toISOString() : null,
    createdAt: new Date(record.createdAt).toISOString(),
    updatedAt: new Date(record.updatedAt).toISOString(),
});
const isApprovedLeaveForDate = async (userId, date) => {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    const leave = await LeaveRequest_1.default.findOne({
        employeeId: userId,
        status: 'Approved',
        fromDate: { $lte: end },
        toDate: { $gte: start },
    });
    return Boolean(leave);
};
const notifyForgotCheckoutIfNeeded = async (user) => {
    const previousDay = new Date();
    previousDay.setDate(previousDay.getDate() - 1);
    previousDay.setHours(0, 0, 0, 0);
    const nextDay = new Date(previousDay);
    nextDay.setDate(nextDay.getDate() + 1);
    const openAttendance = await Attendance_1.default.findOne({
        userId: user.id,
        date: { $gte: previousDay, $lt: nextDay },
        checkIn: { $exists: true, $ne: null },
        $or: [{ checkOut: null }, { checkOut: { $exists: false } }],
    });
    if (!openAttendance) {
        return;
    }
    const targetIds = await (0, notificationService_1.getAdminAndHrUserIds)();
    await (0, notificationService_1.notifyUsers)(targetIds, 'Missed Check-Out', `${user.name} did not check out on ${previousDay.toLocaleDateString()}.`, { type: 'warning', dedupeKey: `missed-checkout-${user.id}-${previousDay.toISOString()}`, actionUrl: '/attendance' });
};
const createAbsenceNotifications = async () => {
    const now = new Date();
    if (now.getHours() < 10) {
        return;
    }
    const { start, end } = getTodayRange();
    const checkedInUserIds = await Attendance_1.default.find({ date: { $gte: start, $lt: end }, checkIn: { $ne: null } }).distinct('userId');
    const employees = await User_1.default.find({ role: 'Employee', status: { $ne: 'Terminated' } }).select('_id name');
    const targetIds = await (0, notificationService_1.getAdminAndHrUserIds)();
    for (const employee of employees) {
        const hasCheckedIn = checkedInUserIds.some((id) => String(id) === employee.id);
        if (hasCheckedIn) {
            continue;
        }
        const hasApprovedLeave = await isApprovedLeaveForDate(employee.id, now);
        if (hasApprovedLeave) {
            continue;
        }
        await (0, notificationService_1.notifyUsers)(targetIds, 'Attendance Alert', `${employee.name} has not checked in today and has no approved leave.`, { type: 'alert', dedupeKey: `absence-${employee.id}-${start.toISOString()}`, actionUrl: '/attendance' });
    }
};
const findTodayAttendance = async (userId) => {
    const { start, end } = getTodayRange();
    return Attendance_1.default.findOne({
        userId,
        date: {
            $gte: start,
            $lt: end,
        },
    }).populate('userId');
};
const attendanceResolvers = {
    Query: {
        myAttendance: async (_, __, context) => {
            ensureEmployee(context);
            const records = await Attendance_1.default.find({ userId: context.user.id })
                .populate('userId')
                .sort({ date: -1, createdAt: -1 });
            return records.map(formatAttendance);
        },
        teamAttendance: async (_, __, context) => {
            ensureAttendanceViewer(context);
            await createAbsenceNotifications();
            const records = await Attendance_1.default.find()
                .populate('userId')
                .sort({ date: -1, createdAt: -1 });
            return records
                .filter((record) => record.userId && record.userId.role === 'Employee')
                .map(formatAttendance);
        },
    },
    Mutation: {
        checkIn: async (_, __, context) => {
            ensureEmployee(context);
            const existingAttendance = await findTodayAttendance(context.user.id);
            if (existingAttendance?.checkIn) {
                throw new apollo_server_express_1.UserInputError('You have already checked in today');
            }
            const currentUser = await User_1.default.findById(context.user.id).select('name email role');
            if (currentUser) {
                await notifyForgotCheckoutIfNeeded(currentUser);
            }
            const now = new Date();
            const { start } = getTodayRange();
            const record = existingAttendance
                ? await Attendance_1.default.findByIdAndUpdate(existingAttendance.id, { checkIn: now }, { new: true }).populate('userId')
                : await Attendance_1.default.create({
                    userId: context.user.id,
                    date: start,
                    checkIn: now,
                }).then((created) => Attendance_1.default.findById(created.id).populate('userId'));
            if (!record) {
                throw new apollo_server_express_1.UserInputError('Failed to record check in');
            }
            if (currentUser && isLateCheckIn(now)) {
                const targetIds = await (0, notificationService_1.getAdminAndHrUserIds)();
                await (0, notificationService_1.notifyUsers)(targetIds, 'Late Check-In Alert', `${currentUser.name} checked in late at ${now.toLocaleTimeString()} after the 9:10 AM grace time.`, { type: 'warning', dedupeKey: `late-checkin-${currentUser.id}-${start.toISOString()}`, actionUrl: '/attendance' });
            }
            return formatAttendance(record);
        },
        checkOut: async (_, __, context) => {
            ensureEmployee(context);
            const existingAttendance = await findTodayAttendance(context.user.id);
            if (!existingAttendance?.checkIn) {
                throw new apollo_server_express_1.UserInputError('You must check in before checking out');
            }
            if (existingAttendance.checkOut) {
                throw new apollo_server_express_1.UserInputError('You have already checked out today');
            }
            const updatedRecord = await Attendance_1.default.findByIdAndUpdate(existingAttendance.id, { checkOut: new Date() }, { new: true }).populate('userId');
            if (!updatedRecord) {
                throw new apollo_server_express_1.UserInputError('Failed to record check out');
            }
            return formatAttendance(updatedRecord);
        },
    },
};
exports.default = attendanceResolvers;
