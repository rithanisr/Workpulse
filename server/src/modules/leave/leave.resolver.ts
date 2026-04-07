import { AuthenticationError, ForbiddenError, UserInputError } from 'apollo-server-express';
import LeaveRequest from '../../models/LeaveRequest';
import { getAdminUserIds, notifyUsers } from '../../services/notificationService';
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
    throw new ForbiddenError('Only employees can access this leave action');
  }
};

const ensureReviewer = (context: any) => {
  requireAuth(context);
  if (context.user.role !== 'Admin' && context.user.role !== 'HR') {
    throw new ForbiddenError('Only Admin and HR can access leave approvals');
  }
};

const hasLeaveOwner = (leaveRequest: any) => Boolean(leaveRequest?.employeeId);

const formatLeave = (leaveRequest: any) => ({
  id: leaveRequest.id,
  employeeId: buildAuthUser(leaveRequest.employeeId),
  leaveType: leaveRequest.leaveType,
  fromDate: new Date(leaveRequest.fromDate).toISOString(),
  toDate: new Date(leaveRequest.toDate).toISOString(),
  reason: leaveRequest.reason,
  status: leaveRequest.status,
  createdAt: new Date(leaveRequest.createdAt).toISOString(),
});

const validateLeaveInput = (input: { leaveType: string; fromDate: string; toDate: string; reason: string }) => {
  const leaveType = String(input?.leaveType ?? '').trim();
  const reason = String(input?.reason ?? '').trim();
  const fromDate = new Date(input?.fromDate);
  const toDate = new Date(input?.toDate);

  if (!leaveType) {
    throw new UserInputError('leaveType is required');
  }
  if (!reason) {
    throw new UserInputError('reason is required');
  }
  if (Number.isNaN(fromDate.getTime())) {
    throw new UserInputError('fromDate must be a valid date');
  }
  if (Number.isNaN(toDate.getTime())) {
    throw new UserInputError('toDate must be a valid date');
  }
  if (toDate < fromDate) {
    throw new UserInputError('toDate cannot be earlier than fromDate');
  }

  return { leaveType, reason, fromDate, toDate };
};

const updateLeaveStatus = async (leaveId: string, status: 'Approved' | 'Rejected') => {
  const updatedLeave = await LeaveRequest.findByIdAndUpdate(
    leaveId,
    { status },
    { new: true }
  ).populate('employeeId');

  if (!updatedLeave) {
    throw new UserInputError('Leave request not found');
  }

  const leaveOwner = updatedLeave.employeeId as any;

  await notifyUsers(
    [String(leaveOwner?._id ?? leaveOwner?.id ?? '')],
    `Leave ${status}`,
    `Your leave request for ${updatedLeave.leaveType} was ${status.toLowerCase()}.`,
    { type: status === 'Approved' ? 'success' : 'alert', actionUrl: '/leave/my' }
  );

  return formatLeave(updatedLeave);
};

const leaveResolvers = {
  Query: {
    myLeaves: async (_: any, __: any, context: any) => {
      ensureEmployee(context);

      const leaveRequests = await LeaveRequest.find({ employeeId: context.user.id })
        .populate('employeeId')
        .sort({ createdAt: -1 });

      return leaveRequests.filter(hasLeaveOwner).map(formatLeave);
    },
    allLeaves: async (_: any, __: any, context: any) => {
      ensureReviewer(context);

      const leaveRequests = await LeaveRequest.find()
        .populate('employeeId')
        .sort({ createdAt: -1 });

      return leaveRequests.filter(hasLeaveOwner).map(formatLeave);
    },
  },
  Mutation: {
    requestLeave: async (_: any, { input }: { input: { leaveType: string; fromDate: string; toDate: string; reason: string } }, context: any) => {
      ensureEmployee(context);

      const validatedInput = validateLeaveInput(input);
      const createdLeave = await LeaveRequest.create({
        employeeId: context.user.id,
        leaveType: validatedInput.leaveType,
        fromDate: validatedInput.fromDate,
        toDate: validatedInput.toDate,
        reason: validatedInput.reason,
        status: 'Pending',
      });

      const populatedLeave = await LeaveRequest.findById(createdLeave.id).populate('employeeId');
      if (!populatedLeave) {
        throw new UserInputError('Failed to load the created leave request');
      }

      const leaveOwner = populatedLeave.employeeId as any;

      const adminUserIds = await getAdminUserIds();
      await notifyUsers(
        adminUserIds,
        'New Leave Request',
        `${leaveOwner?.name ?? 'An employee'} applied for ${populatedLeave.leaveType}.`,
        { type: 'info', actionUrl: '/leave/approvals' }
      );

      return formatLeave(populatedLeave);
    },
    approveLeave: async (_: any, { leaveId }: { leaveId: string }, context: any) => {
      ensureReviewer(context);
      return updateLeaveStatus(leaveId, 'Approved');
    },
    rejectLeave: async (_: any, { leaveId }: { leaveId: string }, context: any) => {
      ensureReviewer(context);
      return updateLeaveStatus(leaveId, 'Rejected');
    },
  },
};

export default leaveResolvers;
