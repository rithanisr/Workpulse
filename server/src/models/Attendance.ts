import { Document, Model, Schema, Types, model } from 'mongoose';

export interface IAttendance extends Document {
  userId: Types.ObjectId;
  date: Date;
  checkIn?: Date;
  checkOut?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AttendanceSchema = new Schema<IAttendance>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    checkIn: {
      type: Date,
    },
    checkOut: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

AttendanceSchema.index({ userId: 1, date: 1 }, { unique: true });

const Attendance: Model<IAttendance> = model<IAttendance>('attendance', AttendanceSchema);

export default Attendance;
