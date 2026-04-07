import { model, Schema, Document, Model } from 'mongoose';

export type SystemRole = 'Admin' | 'HR' | 'Employee';
export type EmploymentStatus = 'Active' | 'OnLeave' | 'Resigned' | 'Terminated';

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  token?: string;

  role: SystemRole;

  // Core employee/profile fields
  employeeId?: string;
  department?: string;
  designation?: string;
  joiningDate?: string;
  phoneNumber?: string;
  salary?: number;
  salaryType?: 'Monthly' | 'Yearly';
  reportingManagerId?: string;
  address?: string;
  bloodGroup?: string;
  country?: string;
  state?: string;
  city?: string;
  jobType?: 'Remote' | 'Full-time' | 'Part-time' | 'Freelancer' | 'Internship' | 'Hybrid';
  profileImage?: string;

  // Backward-compatible fields (older UI/queries)
  mobileno?: string;
  desgination?: string;
  departmentId?: string;
  jobRoleId?: string;

  // Account status
  status?: EmploymentStatus;
  isActive?: boolean;
}

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  token: { type: String },

  role: {
    type: String,
    enum: ['Admin', 'HR', 'Employee'],
    required: true,
    default: 'Employee',
  },

  // Employee/profile fields (new naming)
  employeeId: { type: String, unique: true, sparse: true },
  department: { type: String },
  designation: { type: String },
  joiningDate: { type: String }, // keep as string for now; can migrate to Date later
  phoneNumber: { type: String },
  salary: { type: Number },
  salaryType: { type: String, enum: ['Monthly', 'Yearly'] },
  reportingManagerId: { type: String },
  address: { type: String },
  bloodGroup: { type: String },
  country: { type: String },
  state: { type: String },
  city: { type: String },
  jobType: { type: String, enum: ['Remote', 'Full-time', 'Part-time', 'Freelancer', 'Internship', 'Hybrid'] },
  profileImage: { type: String },

  // Backward-compatible fields (older naming)
  mobileno: { type: String },
  desgination: { type: String },
  departmentId: { type: String },
  jobRoleId: { type: String },

  // Account status
  status: {
    type: String,
    enum: ['Active', 'OnLeave', 'Resigned', 'Terminated'],
    default: 'Active',
  },
  isActive: { type: Boolean, default: true },
});

const User: Model<IUser> = model<IUser>('user', UserSchema);
export default User;
