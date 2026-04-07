import { Document, Model, Schema, Types, model } from 'mongoose';

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface ILeaveRequest extends Document {
  employeeId: Types.ObjectId;
  leaveType: string;
  fromDate: Date;
  toDate: Date;
  reason: string;
  status: LeaveStatus;
  createdAt: Date;
}

const LeaveRequestSchema = new Schema<ILeaveRequest>({
  employeeId: {
    type: Schema.Types.ObjectId,
    ref: 'user',
    required: true,
  },
  leaveType: { type: String, required: true, trim: true },
  fromDate: { type: Date, required: true },
  toDate: { type: Date, required: true },
  reason: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const LeaveRequest: Model<ILeaveRequest> = model<ILeaveRequest>('leave_request', LeaveRequestSchema);

export default LeaveRequest;
