"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const apollo_server_express_1 = require("apollo-server-express");
const LeaveRequest_1 = __importDefault(require("../../models/LeaveRequest"));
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
        throw new apollo_server_express_1.ForbiddenError('Only employees can access this leave action');
    }
};
const ensureReviewer = (context) => {
    requireAuth(context);
    if (context.user.role !== 'Admin' && context.user.role !== 'HR') {
        throw new apollo_server_express_1.ForbiddenError('Only Admin and HR can access leave approvals');
    }
};
const hasLeaveOwner = (leaveRequest) => Boolean(leaveRequest?.employeeId);
const formatLeave = (leaveRequest) => ({
    id: leaveRequest.id,
    employeeId: (0, auth_model_1.buildAuthUser)(leaveRequest.employeeId),
    leaveType: leaveRequest.leaveType,
    fromDate: new Date(leaveRequest.fromDate).toISOString(),
    toDate: new Date(leaveRequest.toDate).toISOString(),
    reason: leaveRequest.reason,
    status: leaveRequest.status,
    createdAt: new Date(leaveRequest.createdAt).toISOString(),
});
const validateLeaveInput = (input) => {
    const leaveType = String(input?.leaveType ?? '').trim();
    const reason = String(input?.reason ?? '').trim();
    const fromDate = new Date(input?.fromDate);
    const toDate = new Date(input?.toDate);
    if (!leaveType) {
        throw new apollo_server_express_1.UserInputError('leaveType is required');
    }
    if (!reason) {
        throw new apollo_server_express_1.UserInputError('reason is required');
    }
    if (Number.isNaN(fromDate.getTime())) {
        throw new apollo_server_express_1.UserInputError('fromDate must be a valid date');
    }
    if (Number.isNaN(toDate.getTime())) {
        throw new apollo_server_express_1.UserInputError('toDate must be a valid date');
    }
    if (toDate < fromDate) {
        throw new apollo_server_express_1.UserInputError('toDate cannot be earlier than fromDate');
    }
    return { leaveType, reason, fromDate, toDate };
};
const updateLeaveStatus = async (leaveId, status) => {
    const updatedLeave = await LeaveRequest_1.default.findByIdAndUpdate(leaveId, { status }, { new: true }).populate('employeeId');
    if (!updatedLeave) {
        throw new apollo_server_express_1.UserInputError('Leave request not found');
    }
    const leaveOwner = updatedLeave.employeeId;
    await (0, notificationService_1.notifyUsers)([String(leaveOwner?._id ?? leaveOwner?.id ?? '')], `Leave ${status}`, `Your leave request for ${updatedLeave.leaveType} was ${status.toLowerCase()}.`, { type: status === 'Approved' ? 'success' : 'alert', actionUrl: '/leave/my' });
    return formatLeave(updatedLeave);
};
const leaveResolvers = {
    Query: {
        myLeaves: async (_, __, context) => {
            ensureEmployee(context);
            const leaveRequests = await LeaveRequest_1.default.find({ employeeId: context.user.id })
                .populate('employeeId')
                .sort({ createdAt: -1 });
            return leaveRequests.filter(hasLeaveOwner).map(formatLeave);
        },
        allLeaves: async (_, __, context) => {
            ensureReviewer(context);
            const leaveRequests = await LeaveRequest_1.default.find()
                .populate('employeeId')
                .sort({ createdAt: -1 });
            return leaveRequests.filter(hasLeaveOwner).map(formatLeave);
        },
    },
    Mutation: {
        requestLeave: async (_, { input }, context) => {
            ensureEmployee(context);
            const validatedInput = validateLeaveInput(input);
            const createdLeave = await LeaveRequest_1.default.create({
                employeeId: context.user.id,
                leaveType: validatedInput.leaveType,
                fromDate: validatedInput.fromDate,
                toDate: validatedInput.toDate,
                reason: validatedInput.reason,
                status: 'Pending',
            });
            const populatedLeave = await LeaveRequest_1.default.findById(createdLeave.id).populate('employeeId');
            if (!populatedLeave) {
                throw new apollo_server_express_1.UserInputError('Failed to load the created leave request');
            }
            const leaveOwner = populatedLeave.employeeId;
            const adminUserIds = await (0, notificationService_1.getAdminUserIds)();
            await (0, notificationService_1.notifyUsers)(adminUserIds, 'New Leave Request', `${leaveOwner?.name ?? 'An employee'} applied for ${populatedLeave.leaveType}.`, { type: 'info', actionUrl: '/leave/approvals' });
            return formatLeave(populatedLeave);
        },
        approveLeave: async (_, { leaveId }, context) => {
            ensureReviewer(context);
            return updateLeaveStatus(leaveId, 'Approved');
        },
        rejectLeave: async (_, { leaveId }, context) => {
            ensureReviewer(context);
            return updateLeaveStatus(leaveId, 'Rejected');
        },
    },
};
exports.default = leaveResolvers;
