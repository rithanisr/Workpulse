"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const UserSchema = new mongoose_1.Schema({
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
const User = (0, mongoose_1.model)('user', UserSchema);
exports.default = User;
